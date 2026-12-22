// Tiệm Bơ Dạo Bước — Kịch bản các chị.
// - CHATS: Chị Bạc Hà nhắn tin tâm tình (tin nhắn đêm khuya, Bơ chọn câu trả lời).
// - STORIES: Chị Mận & Chị Cam là visual novel hẹn hò: tình huống → chọn 1/2/3 → HE / BE / OE.
// Tinh thần: lành mạnh, tôn trọng ranh giới. BE không bi thảm — chỉ là bài học nhẹ về sự tinh tế.
// Dòng thoại: chuỗi = chị nói · {n:'…'} = dẫn truyện · {b:'…'} = Bơ nói.

export const CHATS = {
  bachha: {
    appName: 'Tin nhắn',
    episodes: [
      {
        id: 'e1', minPoints: 0, title: 'Tin nhắn lúc 23:40',
        steps: [
          { npc: ['Bơ ơi, Bơ ngủ chưa?', 'Chị học hoài mà chữ cứ trôi đi đâu hết á 😮‍💨'] },
          { choices: [
            { text: 'Em chưa ngủ, chị kể em nghe đi.', replies: ['Hì, cảm ơn Bơ. Nói với Bơ chị thấy nhẹ ghê.'], points: 2 },
            { text: 'Chị nghỉ 10 phút uống nước nha, em ngồi chờ.', replies: ['Ừ để chị đi rót nước ấm. Bơ đúng là biết cách nói chuyện ghê.'], points: 2 },
            { text: 'Trễ rồi, chị ngủ đi chứ học làm gì nữa.', replies: ['Ừ... chị hiểu rồi. Chắc chị làm phiền Bơ.', 'Thôi chị học tiếp xíu rồi ngủ nha.'], points: 0 },
          ] },
          { npc: ['Chị sợ kỳ thi này lắm.', 'Mọi người cứ bảo chị giỏi, nên chị càng sợ làm mọi người thất vọng.'] },
          { choices: [
            { text: 'Chị giỏi hay không em không biết, nhưng em thấy chị rất cố gắng.', replies: ['Câu này... chị chụp màn hình lưu lại nha 🥹'], points: 2 },
            { text: 'Chị sợ cũng được, sợ nghĩa là chị coi trọng nó mà.', replies: ['Ừm, đúng á. Nghe vậy chị đỡ sợ cái sợ của mình.'], points: 2 },
            { text: 'Đừng nghĩ nhiều, thi xong là hết thôi.', replies: ['Ừ, chắc vậy. Nhưng chị hơi khó không nghĩ nhiều á 😅'], points: 1 },
          ] },
          { npc: ['Chị đi ngủ đây. Cảm ơn Bơ đã trả lời.', 'Mai gặp ở ghế đá phía Nam nha. Ngủ ngon 🌙'] },
        ],
      },
      {
        id: 'e2', minPoints: 2, title: 'Tin nhắn sau buổi thi thử',
        steps: [
          { npc: ['Bơ ơi, hôm nay chị thi thử bị điểm thấp 🥲', 'Chị ra công viên ngồi khóc một chút rồi mới dám nhắn Bơ.'] },
          { choices: [
            { text: 'Chị khóc xong có thấy nhẹ hơn không? Em ở đây nè.', replies: ['Nhẹ hơn thiệt. Có người hỏi thăm đúng chỗ, chị thấy được nghe rồi.'], points: 2 },
            { text: 'Em mua trà chanh qua nha, chị đang ở đâu?', replies: ['Ở ghế đá phía Nam ó. Nhưng không cần đâu, chỉ cần Bơ nhắn tin thôi là đủ rồi 💚'], points: 2 },
            { text: 'Điểm thấp thì ráng học nhiều hơn là xong.', replies: ['Ừ, chị biết. Chị chỉ muốn buồn một chút trước khi ráng thôi...'], points: 0 },
          ] },
          { npc: ['Chị tính sửa lại cách học. Bơ thấy chị nên làm gì trước?'] },
          { choices: [
            { text: 'Ôn lại chỗ sai trước đã, đừng học thêm chỗ mới vội.', replies: ['Hợp lý ghê! Chị làm danh sách chỗ sai liền 📝'], points: 2 },
            { text: 'Ngủ đủ đã, mai tính. Đầu óc mệt học không vô đâu.', replies: ['Haha nghe giống chị tự nhắc mình vậy. Ok, chị ngủ trước.'], points: 2 },
          ] },
          { npc: ['Cảm ơn Bơ nha. Hôm nay chị đã nghĩ mình thua rồi, nhưng nói chuyện xong thấy mình vẫn đang đi tiếp.'] },
        ],
      },
      {
        id: 'e3', minPoints: 5, title: 'Chuyện ở nhà',
        steps: [
          { npc: ['Bơ rảnh không? Chị muốn kể chuyện hơi dài chút.', 'Ở nhà ai cũng kỳ vọng chị đậu ngành này. Còn chị thì... chị cũng không chắc mình thích nó.'] },
          { choices: [
            { text: 'Chị cứ nói tiếp đi, em đọc hết mà.', replies: ['Ừ... chị chưa từng nói chuyện này với ai.'], points: 2 },
            { text: 'Vậy chị thích gì? Hồi nhỏ chị mê cái gì nhất?', replies: ['Hồi nhỏ chị mê vẽ cây cối. Nghe ngộ ha, giờ mới nhớ ra 🌿'], points: 2 },
            { text: 'Ngành đó lương cao mà, chịu khó chút đi chị.', replies: ['Ừ... chị cũng biết vậy. Chắc chị cần tự nghĩ thêm.'], points: 0 },
          ] },
          { npc: ['Chị chưa biết sẽ làm gì. Nhưng nói ra rồi, thấy đỡ tức ngực.', 'Bơ không cần cho chị lời khuyên đâu, nghe là đủ rồi.'] },
          { choices: [
            { text: 'Dạ. Em sẽ nghe chị bất cứ lúc nào chị cần.', replies: ['Bơ đừng tử tế vậy chứ, chị xúc động mất 🥺'], points: 2 },
            { text: 'Chị nghĩ chậm thôi, đường dài mà. Có em đi cùng.', replies: ['Nghe giống lời hứa dễ thương ghê. Chị nhớ nha 💚'], points: 2 },
          ] },
        ],
      },
      {
        id: 'e4', minPoints: 8, title: 'Tin nhắn sau kỳ thi',
        steps: [
          { npc: ['BƠ ƠI!!! Chị thi xong rồi 🎉🎉🎉', 'Chưa biết điểm, nhưng lần đầu tiên chị bước ra khỏi phòng thi mà không run.'] },
          { choices: [
            { text: 'Tuyệt vời! Mình ăn mừng bằng trà chanh nha chị!', replies: ['Okeee, chị bao Bơ luôn. Ghế đá phía Nam, 4 giờ chiều nha!'], points: 2 },
            { text: 'Em tự hào về chị lắm. Giờ chị nghỉ ngơi cho đã đi.', replies: ['Ừm, chị sẽ ngủ một giấc thiệt dài. Cảm ơn Bơ vì mấy tuần qua.'], points: 2 },
          ] },
          { npc: ['Dù điểm sao đi nữa, chị sẽ nhớ những đêm có Bơ nhắn tin cùng.', 'Chị đang nghĩ đến việc vẽ lại cây cối. Chắc chị sẽ vẽ Bơ vào bức đầu tiên 🥑'] },
        ],
      },
    ],
    // Khi đã đọc hết các tin: vài tin nhắn nhỏ, mỗi ngày +1 điểm (nếu chưa tối đa)
    smallTalk: [
      ['Bơ ơi, chị vừa thấy một con chim sẻ đậu trên cuốn sổ của chị 🐦', 'Chị đứng yên mười giây cho nó ở lại.'],
      ['Chị đang nghe lại bản nhạc lo-fi hôm trước Bơ gửi. Nghe là buồn ngủ liền 😴'],
      ['Hôm nay chị học đúng 25 phút rồi nghỉ 5 phút như đã hứa. Bơ khen chị đi 😤'],
    ],
  },
};

// ---------------------------------------------------------------- Visual novel
// node: { scene, lines:[...], choices:[{text, next | branch:[{minLove,next}], love}], end:'HE'|'BE'|'OE', title, epilogue }
export const STORIES = {
  man: {
    title: 'Chiều Cuối Mùa Hồng',
    blurb: 'Mùa hoa sắp tàn, chị Mận có một lá thư chưa dám mở lời.',
    start: 'a1',
    nodes: {
      a1: {
        scene: '🌸 Dưới Cây Hồng Mộng Mơ · chiều muộn',
        lines: [
          { n: 'Chiều cuối mùa hoa. Cánh hồng rơi thành lớp mỏng trên cỏ.' },
          { n: 'Chị Mận ngồi dưới gốc cây, tay cầm một lá thư. Hôm nay chị không tưới vườn như mọi ngày.' },
        ],
        choices: [
          { text: 'Nhẹ nhàng hỏi: "Chị ổn không ạ? Em ngồi cạnh chị được không?"', next: 'b1', love: 2 },
          { text: 'Chạy lại hỏi: "Thư gì vậy chị? Cho em xem với!"', next: 'b2', love: -1 },
          { text: 'Lặng lẽ đặt chai nước mát cạnh chị rồi đứng đợi.', next: 'b1', love: 1 },
        ],
      },
      b1: {
        scene: '🌸 Dưới Cây Hồng Mộng Mơ',
        lines: [
          'Ơ... Bơ đó hả. Ngồi đi, chỗ này còn rộng nè.',
          'Chị nhận được thư mời học khóa làm vườn một năm ở Đà Lạt. Mơ ước của chị từ hồi nhỏ luôn đó.',
          'Nhưng đi là bỏ lại vườn này, bỏ cả cây hồng. Chị vừa mừng vừa sợ.',
        ],
        choices: [
          { text: '"Chị cứ đi đi, em sẽ giúp tưới vườn. Đây là mơ ước của chị mà."', next: 'c_good', love: 2 },
          { text: '"Chị đừng đi mà... ở lại với em đi."', next: 'c_cling', love: -1 },
          { text: '"Mình cùng ngồi viết ra điều chị lo nhé? Em ủng hộ chị dù chị chọn gì."', next: 'c_think', love: 1 },
        ],
      },
      b2: {
        scene: '🌸 Dưới Cây Hồng Mộng Mơ',
        lines: [
          'Chị khẽ gấp lá thư lại, giấu ra sau lưng.',
          'Thư riêng của chị. Bơ hỏi trước đã chứ...',
          { n: 'Không khí chợt hơi lạnh đi.' },
        ],
        choices: [
          { text: '"Em xin lỗi, em vô duyên quá. Chị không muốn nói thì em đợi."', next: 'b1', love: 1 },
          { text: '"Có gì mà giấu, kể em nghe đi mà!"', next: 'end_be1', love: -2 },
        ],
      },
      c_good: {
        scene: '🌸 Hoàng hôn · Cánh hồng bay',
        lines: [
          { n: 'Chị Mận im lặng một lúc, mắt hơi đỏ.' },
          'Bơ nói vậy làm chị thấy mình được tin tưởng ghê. Chị sẽ đi, rồi mùa hoa sau chị về.',
          'Bơ giữ giúp chị cây hồng nha. Còn chị... chị cũng muốn Bơ nói điều gì đó trước khi chị đi.',
        ],
        choices: [
          { text: '"Em sẽ viết thư kể chuyện vườn cho chị mỗi tuần."', branch: [{ minLove: 6, next: 'end_he' }, { next: 'end_oe1' }], love: 2 },
          { text: '"Chắc em cũng quên chị nhanh thôi, chị đi đi."', next: 'end_be2', love: -2 },
          { text: '"Mình chụp một tấm dưới cây hồng nhé? Em muốn nhớ khoảnh khắc này."', branch: [{ minLove: 6, next: 'end_he' }, { next: 'end_oe1' }], love: 1 },
        ],
      },
      c_cling: {
        scene: '🌸 Dưới Cây Hồng Mộng Mơ',
        lines: [
          'Chị nhìn Bơ, giọng dịu nhưng chắc.',
          'Bơ à, chị quý Bơ lắm. Nhưng chị cần được tự quyết định cho cuộc đời mình.',
        ],
        choices: [
          { text: '"Em xin lỗi, em ích kỷ quá. Chị chọn theo lòng chị, em vẫn ở đây."', next: 'c_good', love: 2 },
          { text: '"Vậy chị đi đi! Em giận chị luôn!"', next: 'end_be2', love: -2 },
        ],
      },
      c_think: {
        scene: '🌸 Quyển sổ nhỏ · cánh hoa ép',
        lines: [
          { n: 'Hai đứa lấy sổ ra, viết một cột "mong" một cột "sợ". Cột "mong" dài hơn rất nhiều.' },
          'Ơ, nhìn ra giấy mới thấy mình mong nhiều hơn sợ nè.',
          'Nhưng chị chưa nhắn trả lời được. Chị muốn thêm vài hôm nữa.',
        ],
        choices: [
          { text: '"Chiều mai mình ra đây xem hoa rụng tiếp nha, chị quyết lúc nào cũng được."', next: 'end_oe2', love: 1 },
          { text: '"Em chờ chị quyết xong rồi mình ăn mừng, dù chị chọn đi hay ở."', branch: [{ minLove: 4, next: 'end_he' }, { next: 'end_oe2' }], love: 2 },
        ],
      },
      end_he: {
        end: 'HE', title: 'Mùa Hoa Sau Sẽ Gặp Lại',
        scene: '💌 Một năm sau',
        epilogue: [
          'Chị Mận lên Đà Lạt nhập học. Mỗi tuần một lá thư kể chuyện vườn, và mỗi tuần Bơ gửi lại bằng một cánh hoa ép.',
          'Mùa hoa năm sau, chị trở về với chiếc nón mới và cả balo hạt giống. Cây hồng nở rộ hơn bao giờ hết.',
          'Dưới tán cây, chị cười: "Chị về rồi. Người giữ vườn giỏi nhất công viên đâu rồi nhỉ?"',
        ],
      },
      end_oe1: {
        end: 'OE', title: 'Lá Thư Chưa Gửi',
        scene: '💌 Mùa hồng tàn',
        epilogue: [
          'Chị Mận vẫn lên Đà Lạt. Hai đứa hứa sẽ nhắn tin, nhưng chẳng ai nói đó là lời hứa gì.',
          'Cây hồng ở lại đợi mùa sau. Còn Bơ ở lại, đôi khi ngồi dưới gốc cây, tự hỏi lá thư tiếp theo bao giờ đến.',
        ],
      },
      end_oe2: {
        end: 'OE', title: 'Ngày Mai Hoa Còn Rơi',
        scene: '🌸 Chiều hôm sau',
        epilogue: [
          'Chiều hôm sau hai đứa lại ngồi dưới cây hồng. Chị Mận vẫn chưa quyết, nhưng đã mỉm cười nhiều hơn.',
          'Không ai biết chị sẽ đi hay ở. Chỉ biết cánh hoa vẫn rơi, và chỗ cạnh chị vẫn còn trống cho Bơ.',
        ],
      },
      end_be1: {
        end: 'BE', title: 'Cánh Hoa Lặng Lẽ',
        scene: '🌸 Hoàng hôn · một mình',
        epilogue: [
          'Chị Mận đứng dậy, nhẹ giọng: "Chị muốn ngồi một mình một lúc, Bơ nhé."',
          'Bơ đứng nhìn bóng chị đi xa dần, lòng lăn tăn. Có những chuyện, hỏi đúng cách mới là hỏi.',
          'Hôm sau chị vẫn chào Bơ, nhưng nụ cười đã giữ khoảng cách. Lần sau, hãy hỏi trước và đợi chị sẵn sàng.',
        ],
      },
      end_be2: {
        end: 'BE', title: 'Lời Nói Gió Bay',
        scene: '🌸 Hoàng hôn · một mình',
        epilogue: [
          'Chị Mận im lặng, rồi gật đầu: "Ừ. Chị đi đây."',
          'Chị đi mà không còn hứa hẹn gì. Cây hồng năm đó nở, Bơ ngồi dưới gốc và nhận ra lời nói trong lúc giận đã làm một người bạn buồn.',
          'Nếu có thể làm lại, Bơ sẽ chọn cách nói dịu dàng hơn.',
        ],
      },
    },
  },

  cam: {
    title: 'Vòng Hồ Lúc Bình Minh',
    blurb: 'Cuối tuần có giải chạy 10 km. Chị Cam đang giấu một cơn đau chân.',
    start: 'a1',
    nodes: {
      a1: {
        scene: '🌅 Bờ Hồ Bảy Mẫu · sáng sớm',
        lines: [
          { n: 'Mặt trời vừa nhô lên mặt hồ. Chị Cam ngồi buộc lại dây giày, nhăn mặt khi xoay cổ chân.' },
          'Ê, Bơ! Sớm vậy mà dậy chạy hả? Tuần sau chị có giải 10 km, phải tập thôi!',
        ],
        choices: [
          { text: '"Chân chị sao vậy ạ? Em thấy chị nhăn mặt."', next: 'b1', love: 2 },
          { text: '"Chị chạy đi, em quay video đăng mạng cho chị nha!"', next: 'b2', love: -1 },
          { text: '"Em chạy cùng chị một đoạn nha, em theo nhịp của chị."', next: 'b1', love: 1 },
        ],
      },
      b1: {
        scene: '🌅 Bờ Hồ Bảy Mẫu',
        lines: [
          'Hì, bị Bơ nhìn ra rồi. Cổ chân chị hơi nhói từ hôm qua.',
          'Nhưng chị đã tập ba tháng rồi. Nghỉ là thấy mình phí công.',
        ],
        choices: [
          { text: '"Hôm nay chị nghỉ đi. Giải còn nhiều, chân chỉ có một đôi thôi."', next: 'c_rest', love: 2 },
          { text: '"Chị cố lên! Đau chút có sao đâu, chạy đi!"', next: 'end_be', love: -2 },
          { text: '"Mình đi bộ nhanh nửa vòng thôi, đau thì mình dừng liền."', next: 'c_walk', love: 1 },
        ],
      },
      b2: {
        scene: '🌅 Bờ Hồ Bảy Mẫu',
        lines: [
          'Khoan đã! Chị không thích bị quay khi chưa đồng ý đâu nha.',
          { n: 'Chị Cam đưa tay che ống kính, giọng không giận nhưng rất rõ ràng.' },
        ],
        choices: [
          { text: '"Em xin lỗi chị, lẽ ra em phải hỏi trước. Em cất điện thoại rồi."', next: 'b1', love: 1 },
          { text: '"Có gì đâu, ai cũng đăng mà!"', next: 'end_be', love: -2 },
        ],
      },
      c_rest: {
        scene: '🍊 Ghế đá cạnh xe xiên',
        lines: [
          { n: 'Chị Cam ngẫm nghĩ, rồi thở ra một hơi dài.' },
          'Bơ nói đúng. Chị hơi cố chấp. Nghỉ hôm nay, chườm đá, mai tính tiếp.',
          'Mà này, Bơ đi cùng chị ra xe xiên ăn ké chút gì cho đỡ buồn không?',
        ],
        choices: [
          { text: '"Dạ đi chị! Em chọn xiên phô mai, chị bao em phần nước nha."', branch: [{ minLove: 5, next: 'end_he' }, { next: 'end_oe' }], love: 2 },
          { text: '"Em đưa chị về nghỉ rồi chiều em mang đá lên sau."', branch: [{ minLove: 5, next: 'end_he' }, { next: 'end_oe' }], love: 1 },
        ],
      },
      c_walk: {
        scene: '🌅 Nửa vòng hồ · đi bộ nhanh',
        lines: [
          { n: 'Hai đứa đi bộ nhanh. Được nửa vòng thì chân chị nhói lên, chị khựng lại.' },
          'Ui da... Chị nghĩ mình nên dừng ở đây thật.',
        ],
        choices: [
          { text: '"Dừng thôi chị. Em dìu chị qua ghế đá ngồi nha."', next: 'c_rest', love: 2 },
          { text: '"Ráng thêm một đoạn nữa đi, gần tới rồi mà!"', next: 'end_be', love: -2 },
        ],
      },
      end_he: {
        end: 'HE', title: 'Vạch Đích Của Hai Đứa',
        scene: '🏁 Cuối tuần sau · vạch đích',
        epilogue: [
          'Chị Cam nghỉ đúng một tuần, chân khỏi hẳn. Hôm giải chạy, chị cười toe chạy qua vạch đích với bảng số 142.',
          'Bơ đứng ở đó, tay cầm cam vắt và tấm bảng tự vẽ: "CHỊ CAM GIỎI NHẤT". Chị ôm Bơ một cái thật chặt.',
          '"Chị bảo rồi. Lần sau Bơ chạy cùng chị, mình về đích cùng nhau nha!"',
        ],
      },
      end_oe: {
        end: 'OE', title: 'Chiếc Giày Đặt Cạnh Giường',
        scene: '🍊 Sáng hôm sau',
        epilogue: [
          'Chị Cam nghỉ một ngày rồi hai ngày. Có lúc chị nhắn: "Chân đỡ rồi, nhưng chị vẫn lăn tăn vụ giải chạy".',
          'Đôi giày vẫn đặt cạnh giường. Có chạy hay không, Bơ cũng sẽ ở đó với chai nước cam.',
        ],
      },
      end_be: {
        end: 'BE', title: 'Chân Đau Chưa Khỏi',
        scene: '🪑 Ghế đá · cuối buổi sáng',
        epilogue: [
          'Chị Cam gắng thêm một đoạn, rồi ngồi sụp xuống ghế đá, mặt tái đi.',
          '"Chị muốn ở một mình một lát nhé Bơ." Giọng chị rất nhỏ.',
          'Chị nghỉ nguyên một tháng vì chân đau. Bơ nhận ra: cổ vũ một người đúng lúc không phải là bảo họ đừng nghe cơ thể mình.',
        ],
      },
    },
  },
};
