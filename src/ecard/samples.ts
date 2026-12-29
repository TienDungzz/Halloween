import { messageIds, type Card, type MessageId } from './card'

const notes: Record<MessageId, string> = {
  pumpkin: 'Hù! Tớ để dành cho cậu chiếc kẹo cam cuối cùng đấy.',
  letter: 'Cảm ơn cậu đã luôn kiên nhẫn nghe tớ kể chuyện.',
  crystal: 'Quả cầu bảo rằng mùa thu tới mình lại cùng đi ngắm lá vàng.',
  book: 'Cậu còn nhớ tối mất điện, hai đứa đọc truyện ma bằng đèn pin không?',
  painting: 'Tớ vẫn giữ tấm ảnh mình chụp trước căn nhà đầy bí ngô.',
  candles: 'Mong cậu luôn tìm thấy một chút ánh sáng trong những ngày khó khăn.',
}

function sample(ids: readonly MessageId[]): Card {
  return {
    version: 1,
    sender: 'An',
    recipient: 'Minh Anh',
    greeting: 'Có vài điều tớ giấu trong căn phòng này. Cậu tìm thử nhé!',
    messages: ids.map(id => ({ id, text: notes[id] })),
    finalWish: 'Chúc Minh Anh một Halloween thật ấm áp. Cảm ơn cậu đã thắp sáng thế giới của tớ!',
  }
}

export const sampleCards = {
  3: sample(['letter', 'book', 'candles']),
  5: sample(['pumpkin', 'book', 'painting', 'letter', 'candles']),
  6: sample(messageIds),
}
