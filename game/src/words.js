// Đoán Dấu — word data.
//
// Every entry is a real Vietnamese word. `base` is the word with the target
// syllable stripped of its tone mark; `mark` is the tone mark the player must
// find ('' = không dấu, 'sac' = sắc, 'huyen' = huyền, 'hoi' = hỏi,
// 'nga' = ngã, 'nang' = nặng). `vowel` is the index, inside the target
// syllable, of the vowel that carries the mark. `word` is the full word
// (precomposed, as written). `clue` is the hint the player reads.
//
// Single-syllable entries: the whole base is the target syllable.
// Two-syllable entries: `syl` is the index of the target syllable inside
// `base` (split on spaces); the other syllable keeps its mark in the base,
// so only one dấu is ever missing.

export const MARKS = [
  { key: '', label: 'không dấu', sample: 'a' },
  { key: 'sac', label: 'sắc', sample: 'á' },
  { key: 'huyen', label: 'huyền', sample: 'à' },
  { key: 'hoi', label: 'hỏi', sample: 'ả' },
  { key: 'nga', label: 'ngã', sample: 'ã' },
  { key: 'nang', label: 'nặng', sample: 'ạ' },
];

// Combining marks, used to render a guessed mark on a bare syllable.
export const COMBINING = {
  sac: '́',
  huyen: '̀',
  hoi: '̉',
  nga: '̃',
  nang: '̣',
};

export const SINGLE = [
  { base: 'ma', vowel: 1, mark: '', word: 'ma', clue: 'Bóng trắng bay lượn trong đêm' },
  { base: 'ma', vowel: 1, mark: 'sac', word: 'má', clue: 'Cách gọi mẹ ở miền Nam' },
  { base: 'ma', vowel: 1, mark: 'huyen', word: 'mà', clue: 'Từ nối hai vế đối lập: "Tôi đi, … anh ở lại"' },
  { base: 'ma', vowel: 1, mark: 'hoi', word: 'mả', clue: 'Nơi chôn người đã khuất' },
  { base: 'ma', vowel: 1, mark: 'nga', word: 'mã', clue: 'Con vật chạy nhanh, có bờm' },
  { base: 'ma', vowel: 1, mark: 'nang', word: 'mạ', clue: 'Cây lúa non mới gieo' },
  { base: 'ca', vowel: 1, mark: 'sac', word: 'cá', clue: 'Con vật bơi dưới nước' },
  { base: 'ca', vowel: 1, mark: 'huyen', word: 'cà', clue: 'Quả tím, ăn được, hay đem kho' },
  { base: 'ca', vowel: 1, mark: 'hoi', word: 'cả', clue: 'Từ chỉ toàn bộ: "… nhà đều vui"' },
  { base: 'la', vowel: 1, mark: 'sac', word: 'lá', clue: 'Phần xanh trên cành cây' },
  { base: 'la', vowel: 1, mark: 'huyen', word: 'là', clue: 'Từ nối: "Đây … nhà tôi"' },
  { base: 'la', vowel: 1, mark: 'nang', word: 'lạ', clue: 'Cảm giác khi gặp điều chưa từng thấy' },
  { base: 'co', vowel: 1, mark: 'sac', word: 'có', clue: 'Từ chỉ sự sở hữu: "Tôi … một quyển sách"' },
  { base: 'co', vowel: 1, mark: 'huyen', word: 'cò', clue: 'Chim chân dài đứng bên ruộng' },
  { base: 'co', vowel: 1, mark: 'hoi', word: 'cỏ', clue: 'Cây mọc đầy trên bãi đất trống' },
  { base: 'me', vowel: 1, mark: 'sac', word: 'mé', clue: 'Mép, bên lề: "ngồi ở … đường"' },
  { base: 'me', vowel: 1, mark: 'huyen', word: 'mè', clue: 'Hạt nhỏ dùng rắc lên bánh' },
  { base: 'me', vowel: 1, mark: 'nang', word: 'mẹ', clue: 'Người sinh ra ta' },
  { base: 'đo', vowel: 1, mark: 'huyen', word: 'đò', clue: 'Tìm kiếm cẩn thận từng chút một' },
  { base: 'đo', vowel: 1, mark: 'hoi', word: 'đỏ', clue: 'Màu của máu' },
  { base: 'đô', vowel: 1, mark: 'sac', word: 'đố', clue: 'Câu hỏi khó cần giải đáp' },
  { base: 'đô', vowel: 1, mark: 'nang', word: 'độ', clue: 'Mức đo, ví dụ: "nhiệt …"' },
  { base: 'đa', vowel: 1, mark: 'sac', word: 'đá', clue: 'Vật cứng, dùng xây nhà' },
  { base: 'đa', vowel: 1, mark: 'huyen', word: 'đà', clue: 'Kéo dài ra: "con đường … dằng dặc"' },
  { base: 'đa', vowel: 1, mark: 'nga', word: 'đã', clue: 'Hoang …, sống ngoài tự nhiên' },
  { base: 'đa', vowel: 1, mark: 'nang', word: 'đạ', clue: 'Từ đáp lễ phép của người nhỏ' },
  { base: 'qua', vowel: 2, mark: 'sac', word: 'quá', clue: 'Vượt mức: "… nhiều rồi"' },
  { base: 'qua', vowel: 2, mark: 'huyen', word: 'quà', clue: 'Thứ tặng cho nhau ngày sinh nhật' },
  { base: 'qua', vowel: 2, mark: 'hoi', word: 'quả', clue: 'Trái cây tròn, mọng nước' },
  { base: 'qua', vowel: 2, mark: 'nang', word: 'quạ', clue: 'Chim đen, kêu quạ quạ' },
  { base: 'hoa', vowel: 2, mark: 'sac', word: 'hoá', clue: 'Biến thành cái khác' },
  { base: 'hoa', vowel: 2, mark: 'huyen', word: 'hoà', clue: 'Sống … thuận với nhau' },
  { base: 'hoa', vowel: 2, mark: 'hoi', word: 'hoả', clue: 'Lửa, ví dụ: "núi …"' },
  { base: 'sao', vowel: 1, mark: '', word: 'sao', clue: 'Ngôi lấp lánh trên trời đêm' },
  { base: 'sao', vowel: 1, mark: 'sac', word: 'sáo', clue: 'Ống trúc thổi thành nhạc' },
  { base: 'sao', vowel: 1, mark: 'huyen', word: 'sào', clue: 'Cây dài dùng chống thuyền' },
  { base: 'cam', vowel: 1, mark: 'sac', word: 'cám', clue: 'Phần còn lại sau khi xay gạo' },
  { base: 'cam', vowel: 1, mark: 'hoi', word: 'cảm', clue: '… thấy vui trong lòng' },
  { base: 'căm', vowel: 1, mark: 'nang', word: 'cặm', clue: '… cụi làm việc không ngừng' },
  { base: 'non', vowel: 1, mark: '', word: 'non', clue: 'Còn trẻ, chưa chín' },
  { base: 'non', vowel: 1, mark: 'sac', word: 'nón', clue: 'Mũ đội đầu hình chóp' },
  { base: 'non', vowel: 1, mark: 'huyen', word: 'nòn', clue: 'Mầm cây mới nhú, còn …' },
  { base: 'bo', vowel: 1, mark: 'sac', word: 'bó', clue: 'Gom lại thành một nắm' },
  { base: 'bo', vowel: 1, mark: 'huyen', word: 'bò', clue: 'Con vật cho sữa, có sừng' },
  { base: 'bô', vowel: 1, mark: 'huyen', word: 'bồ', clue: 'Bạn thân, người yêu (nói vui)' },
  { base: 'bô', vowel: 1, mark: 'hoi', word: 'bổ', clue: 'Chặt ra làm đôi' },
  { base: 'tan', vowel: 1, mark: '', word: 'tan', clue: 'Biến mất, không còn nữa' },
  { base: 'tan', vowel: 1, mark: 'sac', word: 'tán', clue: 'Ngồi … gẫu với bạn' },
  { base: 'tan', vowel: 1, mark: 'huyen', word: 'tàn', clue: 'Phần còn lại sau khi cháy' },
  { base: 'tan', vowel: 1, mark: 'hoi', word: 'tản', clue: 'Đi … bộ khắp nơi' },
  { base: 'gia', vowel: 2, mark: 'sac', word: 'giá', clue: 'Số tiền phải trả khi mua' },
  { base: 'gia', vowel: 2, mark: 'huyen', word: 'già', clue: 'Người nhiều tuổi' },
  { base: 'gia', vowel: 2, mark: 'hoi', word: 'giả', clue: 'Không thật, làm nhái' },
  { base: 'gia', vowel: 2, mark: 'nga', word: 'giã', clue: 'Dùng chày … gạo' },
];

export const DOUBLE = [
  { base: 'qua táo', syl: 0, vowel: 2, mark: 'hoi', word: 'quả táo', clue: 'Trái cây đỏ, giòn, ăn rất ngon' },
  { base: 'ca phê', syl: 0, vowel: 1, mark: 'huyen', word: 'cà phê', clue: 'Thức uống đắng, uống buổi sáng' },
  { base: 'con meo', syl: 1, vowel: 1, mark: 'huyen', word: 'con mèo', clue: 'Con vật kêu meo meo, bắt chuột' },
  { base: 'hoa hông', syl: 1, vowel: 1, mark: 'huyen', word: 'hoa hồng', clue: 'Loài hoa đỏ, tượng trưng cho tình yêu' },
  { base: 'cai bàn', syl: 0, vowel: 1, mark: 'sac', word: 'cái bàn', clue: 'Đồ dùng để viết, để ăn' },
  { base: 'qua cam', syl: 0, vowel: 2, mark: 'hoi', word: 'quả cam', clue: 'Trái cây vàng, nhiều vitamin C' },
  { base: 'con ga', syl: 1, vowel: 1, mark: 'huyen', word: 'con gà', clue: 'Con vật gáy ò ó o buổi sáng' },
  { base: 'cây cau', syl: 0, vowel: 1, mark: 'huyen', word: 'cầy cau', clue: 'Cây cao, cho quả ăn với trầu' },
  { base: 'trà đa', syl: 1, vowel: 1, mark: 'sac', word: 'trà đá', clue: 'Thức uống giải khát vỉa hè' },
  { base: 'đen pin', syl: 0, vowel: 1, mark: 'huyen', word: 'đèn pin', clue: 'Dụng cụ soi sáng cầm tay' },
  { base: 'xe đap', syl: 1, vowel: 1, mark: 'nang', word: 'xe đạp', clue: 'Phương tiện hai bánh, đạp bằng chân' },
  { base: 'banh mì', syl: 0, vowel: 1, mark: 'sac', word: 'bánh mì', clue: 'Món ăn sáng kẹp thịt, nổi tiếng của Việt Nam' },
  { base: 'ca chua', syl: 0, vowel: 1, mark: 'huyen', word: 'cà chua', clue: 'Quả đỏ, nấu canh hay ăn sống' },
  { base: 'ao dài', syl: 0, vowel: 0, mark: 'sac', word: 'áo dài', clue: 'Trang phục truyền thống của phụ nữ Việt' },
  { base: 'non lá', syl: 0, vowel: 1, mark: 'sac', word: 'nón lá', clue: 'Mũ chóp truyền thống đội đi nắng' },
];
