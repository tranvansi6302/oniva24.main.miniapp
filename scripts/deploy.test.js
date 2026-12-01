import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { PassThrough } from 'node:stream'
import { test } from 'node:test'
import { deployMiniApp, incrementPatchVersion, promptRelease } from './deploy.js'
import { timestamp, zipPath } from './zip-path.js'

const ZIP = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x00, 0xff, 0x80, 0x42])

const createFixture = async (t, { status = 200, response = { isSuccess: true, data: { id: 1 } }, rawResponse } = {}) => {
  // workspace tạm: <tmp>/homebooking-miniapp-deploy-*/app là thư mục app, build chung nằm ở <tmp>/homebooking-miniapp-deploy-*/build
  const workspace = await mkdtemp(join(tmpdir(), 'homebooking-miniapp-deploy-'))
  t.after(async () => {
    // Chỉ xoá thư mục tạm do chính test tạo, đã kiểm tra đường dẫn tuyệt đối.
    assert.equal(dirname(resolve(workspace)), resolve(tmpdir()))
    assert.ok(basename(workspace).startsWith('homebooking-miniapp-deploy-'))
    await rm(workspace, { recursive: true, force: true })
  })
  const root = join(workspace, 'app')
  await mkdir(root)
  const packagePath = join(root, 'package.json')
  const original = `${JSON.stringify({ name: 'hb.main', version: '1.0.1', ejsc: { appId: 'homebooking.main' } }, null, 2).replaceAll('\n', '\r\n')}\r\n`
  await writeFile(packagePath, original)
  const requests = []
  const server = createServer(async (request, reply) => {
    const chunks = []
    for await (const chunk of request) chunks.push(chunk)
    requests.push({ method: request.method, url: request.url, headers: request.headers, body: JSON.parse(Buffer.concat(chunks).toString('utf8')) })
    reply.writeHead(status, { 'Content-Type': 'application/json' })
    reply.end(rawResponse ?? JSON.stringify(response))
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  t.after(() => new Promise((done) => server.close(done)))
  const runZip = async () => {
    const pkg = JSON.parse(await readFile(packagePath, 'utf8'))
    const output = zipPath(root, pkg.ejsc.appId, 'dev', timestamp())
    await mkdir(dirname(output), { recursive: true })
    await writeFile(output, ZIP)
  }
  return {
    original,
    packagePath,
    requests,
    options: {
      root,
      version: '1.0.2',
      changeLog: '  Sửa lỗi và cập nhật giao diện  ',
      token: 'test-token',
      apiBaseUrl: `http://127.0.0.1:${server.address().port}/v1/`,
      runZip,
    },
  }
}

test('gợi ý patch tiếp theo từ version hiện tại trong package.json', () => {
  assert.equal(incrementPatchVersion('1.0.1'), '1.0.2')
  assert.equal(incrementPatchVersion('1.0.9'), '1.0.10')
  assert.equal(incrementPatchVersion('0.1.0'), '0.1.1')
  for (const version of ['1.0', '01.0.1', '1.0.-1', '../1.0.1', '1.0.1-beta']) assert.throws(() => incrementPatchVersion(version), /x.y.z/)
})

const simulatePrompt = (versionKeys, tokenKeys = 'private-test-token\r') => {
  const input = new PassThrough()
  const output = new PassThrough()
  let transcript = ''
  let step = 0
  output.on('data', (chunk) => {
    transcript += chunk.toString()
    const triggers = ['1.0.2', 'Changelog: ', 'Token (ẩn khi nhập): ']
    const answers = [versionKeys, 'Cập nhật mini app\r', tokenKeys]
    if (step < triggers.length && transcript.includes(triggers[step])) {
      const answer = answers[step++]
      queueMicrotask(() => input.write(answer))
    }
  })
  return {
    result: promptRelease({ currentVersion: '1.0.1', input, output }).finally(() => {
      input.destroy()
      output.destroy()
    }),
    transcript: () => transcript,
  }
}

test('terminal điền sẵn patch + 1, Enter chấp nhận và không hiển thị token', async () => {
  const prompt = simulatePrompt('\r')
  assert.deepEqual(await prompt.result, { version: '1.0.2', changeLog: 'Cập nhật mini app', token: 'private-test-token' })
  assert.ok(!prompt.transcript().includes('private-test-token'))
})

test('terminal cho phép sửa trực tiếp version đã điền sẵn', async () => {
  const prompt = simulatePrompt('\x152.4.6\r')
  assert.equal((await prompt.result).version, '2.4.6')
})

test('Ctrl+C khi nhập token kết thúc prompt và không hiển thị token', async () => {
  const prompt = simulatePrompt('\r', 'private-test-token\x03')
  await assert.rejects(prompt.result, { name: 'AbortError' })
  assert.ok(!prompt.transcript().includes('private-test-token'))
})

test('gửi đúng endpoint, token thô, changelog, appId và nguyên byte ZIP ở dạng base64; lưu version khi thành công', async (t) => {
  const fixture = await createFixture(t)
  const result = await deployMiniApp({ ...fixture.options, token: ' Bearer test-token ' })
  assert.equal(fixture.requests.length, 1)
  const request = fixture.requests[0]
  assert.equal(request.method, 'POST')
  assert.equal(request.url, '/v1/miniapp/MiniAppBuild')
  assert.equal(request.headers.authorization, 'test-token')
  assert.equal(request.headers['content-type'], 'application/json')
  assert.deepEqual(request.body, {
    appId: 'homebooking.main',
    mabVersion: '1.0.2',
    mabChangeLog: 'Sửa lỗi và cập nhật giao diện',
    fileDataBase64: ZIP.toString('base64'),
  })
  assert.deepEqual(Buffer.from(request.body.fileDataBase64, 'base64'), ZIP)
  assert.equal(JSON.parse(await readFile(fixture.packagePath, 'utf8')).version, '1.0.2')
  assert.equal(dirname(result.zipPath), join(fixture.options.root, '..', 'build-miniapps', 'main'))
  assert.match(basename(result.zipPath), /^homebooking.main\.dev-\d{14}\.zip$/)
})

test('dùng version do người nhập sửa cho API và package.json', async (t) => {
  const fixture = await createFixture(t)
  await deployMiniApp({ ...fixture.options, version: '2.3.4' })
  assert.equal(fixture.requests[0].body.mabVersion, '2.3.4')
  assert.equal(JSON.parse(await readFile(fixture.packagePath, 'utf8')).version, '2.3.4')
})

test('build lỗi thì khôi phục nguyên package.json và không upload', async (t) => {
  const fixture = await createFixture(t)
  await assert.rejects(
    deployMiniApp({
      ...fixture.options,
      runZip: async () => {
        throw new Error('Build lỗi')
      },
    }),
    /Build lỗi/,
  )
  assert.equal(await readFile(fixture.packagePath, 'utf8'), fixture.original)
  assert.equal(fixture.requests.length, 0)
})

test('không lấy ZIP cũ khi lần build này không tạo ZIP mới', async (t) => {
  const fixture = await createFixture(t)
  await fixture.options.runZip()
  await assert.rejects(deployMiniApp({ ...fixture.options, runZip: async () => {} }), /ENOENT/)
  assert.equal(await readFile(fixture.packagePath, 'utf8'), fixture.original)
  assert.equal(fixture.requests.length, 0)
})

for (const [label, responseOptions, expected] of [
  ['HTTP 401', { status: 401, response: { message: 'Token hết hạn' } }, /Token hết hạn/],
  ['HTTP 200 nhưng nghiệp vụ thất bại', { response: { isSuccess: false, message: 'Version đã tồn tại' } }, /Version đã tồn tại/],
  ['envelope có statusCode lỗi', { response: { statusCode: 500, message: 'Lỗi lưu bản build' } }, /Lỗi lưu bản build/],
  ['nội dung trả về không phải JSON', { rawResponse: '<html>Lỗi proxy</html>' }, /không phải JSON/],
]) {
  test(`${label}: báo lỗi và khôi phục version`, async (t) => {
    const fixture = await createFixture(t, responseOptions)
    await assert.rejects(deployMiniApp(fixture.options), expected)
    assert.equal(await readFile(fixture.packagePath, 'utf8'), fixture.original)
    assert.equal(fixture.requests.length, 1)
  })
}

test('hủy sau build thì khôi phục version và không upload', async (t) => {
  const fixture = await createFixture(t)
  const controller = new AbortController()
  await assert.rejects(
    deployMiniApp({
      ...fixture.options,
      signal: controller.signal,
      runZip: async () => {
        controller.abort()
      },
    }),
    { name: 'AbortError' },
  )
  assert.equal(await readFile(fixture.packagePath, 'utf8'), fixture.original)
  assert.equal(fixture.requests.length, 0)
})

test('lỗi TLS hiển thị nguyên nhân cụ thể, không tự gửi lại và khôi phục version', async (t) => {
  const fixture = await createFixture(t)
  const cause = Object.assign(new Error('unable to verify the first certificate'), { code: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' })
  const request = t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('fetch failed', { cause })
  })
  await assert.rejects(deployMiniApp(fixture.options), /UNABLE_TO_VERIFY_LEAF_SIGNATURE.*unable to verify the first certificate.*chứng chỉ TLS/)
  assert.equal(request.mock.callCount(), 1)
  assert.equal(await readFile(fixture.packagePath, 'utf8'), fixture.original)
})

test('lỗi mạng hiển thị mã kết nối, khôi phục version và không tự gửi lại', async (t) => {
  const fixture = await createFixture(t)
  const cause = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:1'), { code: 'ECONNREFUSED' })
  const request = t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('fetch failed', { cause })
  })
  await assert.rejects(deployMiniApp(fixture.options), /ECONNREFUSED/)
  assert.equal(request.mock.callCount(), 1)
  assert.equal(await readFile(fixture.packagePath, 'utf8'), fixture.original)
})

test('hết thời gian upload báo rõ thời gian chờ và khôi phục version', async (t) => {
  const fixture = await createFixture(t)
  t.mock.method(globalThis, 'fetch', async () => {
    throw new DOMException('The operation was aborted due to timeout', 'TimeoutError')
  })
  await assert.rejects(deployMiniApp(fixture.options), /quá thời gian chờ 120 giây/)
  assert.equal(await readFile(fixture.packagePath, 'utf8'), fixture.original)
})

test('thiếu token, changelog hoặc version sai thì không sửa package.json và không upload', async (t) => {
  const fixture = await createFixture(t)
  for (const invalid of [{ token: ' ' }, { token: 'abc\ndef' }, { changeLog: ' ' }, { version: '../1.0.2' }]) {
    await assert.rejects(deployMiniApp({ ...fixture.options, ...invalid }))
    assert.equal(await readFile(fixture.packagePath, 'utf8'), fixture.original)
  }
  assert.equal(fixture.requests.length, 0)
})
