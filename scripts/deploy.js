/** CLI Node.js: nhập thông tin phát hành, chạy pnpm zip và upload MiniAppBuild. */
import { spawn } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import * as tls from 'node:tls'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import { clearZips, findZip } from './zip-path.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

export const configureSystemCertificates = () => {
  // Node >= 22.19: bổ sung CA được hệ điều hành tin cậy, giữ nguyên CA mặc định và xác minh TLS.
  if (typeof tls.getCACertificates !== 'function' || typeof tls.setDefaultCACertificates !== 'function') return
  tls.setDefaultCACertificates([...new Set([...tls.getCACertificates('default'), ...tls.getCACertificates('system')])])
}

const validateVersion = (version) => {
  if (!VERSION_PATTERN.test(version)) throw new Error('Version phải có dạng x.y.z, ví dụ 1.0.2.')
}

export const incrementPatchVersion = (version) => {
  validateVersion(version)
  const [major, minor, patch] = version.split('.')
  return `${major}.${minor}.${BigInt(patch) + 1n}`
}

const buildZip = (root, signal) =>
  new Promise((resolveBuild, rejectBuild) => {
    // Dùng chính CLI pnpm đang chạy script, không gọi shell/pnpm.cmd trên Windows.
    if (!process.env.npm_execpath) return rejectBuild(new Error('Hãy chạy bằng lệnh pnpm deploy:miniapp.'))
    const child = spawn(process.execPath, [process.env.npm_execpath, 'run', 'zip'], { cwd: root, stdio: 'inherit', signal })
    child.once('error', rejectBuild)
    child.once('close', (code) => {
      if (code === 0) resolveBuild()
      else rejectBuild(new Error('pnpm zip thất bại; chưa gửi bản build lên API.'))
    })
  })

const getEndpoint = (apiBaseUrl) => {
  let url
  try {
    url = new URL(`${apiBaseUrl.replace(/\/+$/, '')}/miniapp/MiniAppBuild`)
  } catch {
    throw new Error('VITE_API_BASE_URL của môi trường production phải là URL tuyệt đối, ví dụ https://api.example.com/v1.')
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash)
    throw new Error('VITE_API_BASE_URL phải là URL HTTP(S) và không chứa thông tin đăng nhập, query hoặc hash.')
  return url.href
}

const uploadBuild = async (url, token, body, signal) => {
  configureSystemCertificates()
  const timeout = AbortSignal.timeout(120_000)
  let response
  let text
  try {
    // eslint-disable-next-line no-restricted-globals -- CLI chạy trong Node.js, độc lập với HTTP/phiên đăng nhập của WebView.
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: token },
      body: JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      redirect: 'error',
    })
    text = await response.text()
  } catch (error) {
    if (signal?.aborted) throw error
    if (error.name === 'TimeoutError') throw new Error('Upload quá thời gian chờ 120 giây.', { cause: error })
    const cause = error.cause ?? error
    const code = cause.code ? ` (${cause.code})` : ''
    const certificateHint = /CERT|ISSUER|SIGNATURE/.test(cause.code ?? '')
      ? ' Không xác minh được chứng chỉ TLS; kiểm tra chuỗi chứng chỉ server và dùng Node >= 22.19 để nhận kho CA của hệ điều hành.'
      : ''
    throw new Error(`Không thể kết nối API ${new URL(url).origin}${code}: ${cause.message}.${certificateHint}`, { cause: error })
  }
  let result
  try {
    result = text.trim() ? JSON.parse(text) : null
  } catch {
    throw new Error(`API trả nội dung không phải JSON (HTTP ${response.status}).`)
  }
  const failed =
    result === false ||
    ['isSuccess', 'success', 'succeeded', 'ok'].some((key) => result?.[key] === false) ||
    result?.statusCode >= 400 ||
    (typeof result?.code === 'number' && 'data' in result && ![0, 200].includes(result.code))
  if (!response.ok || failed) {
    const message = [result?.message, result?.msg, result?.messageCode, result?.title].find((value) => typeof value === 'string' && value.trim())
    throw new Error(`Upload thất bại (HTTP ${response.status})${message ? `: ${message}` : '.'}`)
  }
}

export const deployMiniApp = async ({ root = ROOT, version, changeLog, token, apiBaseUrl, signal, runZip = buildZip }) => {
  validateVersion(version)
  if (!changeLog?.trim()) throw new Error('Changelog không được để trống.')
  token = token?.trim().replace(/^Bearer\s+/i, '')
  if (!token || /[\r\n]/.test(token)) throw new Error('Token không được để trống hoặc chứa ký tự xuống dòng.')
  const endpoint = getEndpoint(apiBaseUrl)
  const packagePath = join(root, 'package.json')
  const original = await readFile(packagePath, 'utf8')
  const pkg = JSON.parse(original)
  const appId = pkg.atcorp?.appId
  if (typeof appId !== 'string' || !/^[a-zA-Z0-9][\w.-]*$/.test(appId)) throw new Error('Cần khai báo atcorp.appId hợp lệ trong package.json.')
  const newline = original.includes('\r\n') ? '\r\n' : '\n'
  const updated = `${JSON.stringify({ ...pkg, version }, null, 2).replaceAll('\n', newline)}${newline}`
  signal?.throwIfAborted()
  await writeFile(packagePath, updated)
  try {
    // xoá ZIP dev cũ để không gửi nhầm bản trước nếu lần build này không tạo ZIP; upload bản dev (máy chủ test, cùng VITE_API_BASE_URL)
    clearZips(root, appId, ['dev'])
    await runZip(root, signal)
    signal?.throwIfAborted()
    const zipPath = findZip(root, appId, 'dev')
    const zip = await readFile(zipPath)
    console.log(`\nĐang upload ${appId} v${version} (${(zip.length / 1024).toFixed(1)} KB)…`)
    await uploadBuild(endpoint, token, { appId, mabVersion: version, mabChangeLog: changeLog.trim(), fileDataBase64: zip.toString('base64') }, signal)
    return { appId, version, zipPath }
  } catch (error) {
    // Không ghi đè nếu package.json được người dùng chỉnh tiếp trong lúc build/upload.
    if ((await readFile(packagePath, 'utf8')) === updated) await writeFile(packagePath, original)
    else console.error('package.json đã được sửa trong lúc deploy; hãy kiểm tra lại version vì không thể tự khôi phục.')
    throw error
  }
}

export const promptRelease = async ({ currentVersion, input = process.stdin, output = process.stdout, signal }) => {
  const controller = new AbortController()
  const abort = () => controller.abort()
  const promptSignal = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal
  let hidden = false
  const promptOutput = new Writable({
    write(chunk, encoding, callback) {
      if (!hidden) output.write(chunk, encoding)
      callback()
    },
  })
  const prompt = createInterface({ input, output: promptOutput, terminal: true, historySize: 0 })
  prompt.on('SIGINT', abort)
  prompt.on('close', abort)
  const ask = async (label, { initial = '', secret = false, validate } = {}) => {
    for (;;) {
      let value
      try {
        hidden = false
        const answer = prompt.question(label, { signal: promptSignal })
        hidden = secret
        if (initial) prompt.write(initial)
        value = (await answer).trim()
      } finally {
        hidden = false
        if (secret) output.write('\n')
      }
      try {
        if (!value) throw new Error('Không được để trống.')
        validate?.(value)
        return value
      } catch (error) {
        output.write(`${error.message}\n`)
      }
    }
  }
  try {
    const version = await ask('Version phát hành (có thể sửa): ', { initial: incrementPatchVersion(currentVersion), validate: validateVersion })
    const changeLog = await ask('Changelog: ')
    const token = (await ask('Token (ẩn khi nhập): ', { secret: true })).replace(/^Bearer\s+/i, '')
    return { version, changeLog, token }
  } finally {
    prompt.removeListener('close', abort)
    prompt.close()
    promptOutput.end()
  }
}

const main = async () => {
  if (process.argv.includes('--help')) {
    console.log('pnpm deploy:miniapp\nNhập version (điền sẵn patch + 1), changelog và token (ẩn) để build ZIP và upload MiniAppBuild.')
    return
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Chạy pnpm deploy:miniapp trong terminal tương tác để nhập version, changelog và token.')
  const pkg = JSON.parse(await readFile(join(ROOT, 'package.json'), 'utf8'))
  const apiBaseUrl = loadEnv('production', ROOT, 'VITE_').VITE_API_BASE_URL
  console.log(`\nApp ID: ${pkg.atcorp?.appId}\nVersion hiện tại: ${pkg.version}\nAPI: ${getEndpoint(apiBaseUrl)}\n`)
  const controller = new AbortController()
  const abort = () => controller.abort()
  process.once('SIGINT', abort)
  process.once('SIGTERM', abort)
  let token = ''
  try {
    const release = await promptRelease({ currentVersion: pkg.version, signal: controller.signal })
    token = release.token
    const result = await deployMiniApp({ ...release, apiBaseUrl, signal: controller.signal })
    console.log(`\nĐã deploy ${result.appId} v${result.version}.\nZIP: ${result.zipPath}\nĐã lưu version ${result.version} vào package.json.`)
  } catch (error) {
    if (controller.signal.aborted || error.name === 'AbortError') throw new Error('Đã hủy deploy.', { cause: error })
    // Không để thông báo lỗi từ server vô tình in lại token vừa nhập.
    throw new Error(token ? error.message.replaceAll(token, '[token ẩn]') : error.message, { cause: error })
  } finally {
    process.removeListener('SIGINT', abort)
    process.removeListener('SIGTERM', abort)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`\n${error.message}`)
    process.exitCode = 1
  })
}
