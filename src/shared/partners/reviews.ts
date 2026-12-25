/** Một đánh giá của khách. */
export type Review = {
  id: string
  author: string
  /** Bình luận cộng đồng không có điểm. */
  rating?: number
  date: string
  comment: string
}

/** Đánh giá MẪU: chưa có API đánh giá. */
export const SAMPLE_REVIEWS: Review[] = [
  { id: 'r1', author: 'Minh Anh', rating: 5, date: '02/12/2026', comment: 'Đến đúng giờ, làm kỹ và dọn gọn sau khi xong.' },
  { id: 'r2', author: 'Quốc Huy', rating: 5, date: '27/11/2026', comment: 'Báo giá rõ ràng, không phát sinh thêm. Sẽ đặt lại.' },
  { id: 'r3', author: 'Thu Trang', rating: 4, date: '19/11/2026', comment: 'Nhân viên lịch sự, chất lượng tốt, hơi trễ 10 phút.' },
]
