import type { LessonBody } from "@/content/schema";
import { codeFor } from "./code";

const SRC = "context-engineering";
const code = codeFor("vi");

export const vi: LessonBody = {
  title: "Context Engineering: Dùng sự chú ý của agent cho đúng chỗ",
  subtitle:
    "Vì sao context window càng đầy agent có thể càng kém, và bốn công cụ giúp nó giữ tập trung: truy xuất just-in-time, compaction, ghi chú và sub-agent.",
  hook: "Ở bước 5, agent của bạn rất sắc bén. Đến bước 40, nó quên quyết định do chính nó đưa ra. Prompt không đổi. Context thì có.",
  sections: [
    {
      id: "intro",
      kind: "intro",
      title: "Agent quên quyết định của chính mình",
      blocks: [
        { type: "p", text: "Bạn giao cho agent việc migrate 30 service sang API mới. Ngay từ đầu, nó quyết định, hoàn toàn đúng, là không đụng vào bảng billing. Suốt một giờ, nó đọc file, chạy test, sửa code. Rồi đến bước 40, nó migrate luôn billing." },
        { type: "p", text: "Không ai sửa prompt. Quyết định kia có khi vẫn còn trong cuộc hội thoại, chỉ là bị chôn dưới nội dung file và log test. Phản xạ thường thấy là viết prompt nghiêm khắc hơn, hoặc mua window lớn hơn. Đội Applied AI của Anthropic đề nghị một câu hỏi khác: ở bước này, model nên nhìn thấy những token nào?" },
        { type: "p", text: "Đó chính là **context engineering**, chủ đề của bài viết “Effective context engineering for AI agents” (tháng 9/2025). Nguyên tắc chỉ đạo gói gọn trong một câu:" },
        { type: "quote", text: "find the smallest set of high-signal tokens that maximize the likelihood of your desired outcome", translation: "tìm tập token nhỏ nhất, giàu tín hiệu nhất, giúp tối đa hóa khả năng đạt được kết quả bạn mong muốn", sourceId: SRC },
        { type: "callout", tone: "insight", title: "Sau bài học, bạn sẽ có thể", text: "Giải thích context rot và ngân sách chú ý; quyết định thứ gì nạp sẵn, thứ gì lấy đúng lúc cần; chọn giữa compaction, ghi chú và sub-agent cho một task dài; và nhận ra cách mỗi kỹ thuật thất bại." },
      ],
    },
    {
      id: "intuition",
      kind: "concept",
      title: "Trực giác: một cái bàn, không phải nhà kho",
      blocks: [
        { type: "p", text: "Hãy hình dung một chiếc bàn nhỏ đặt trước kho lưu trữ lớn. Bạn làm việc tốt khi trên bàn chỉ có ba tài liệu cần dùng ngay. Chất lên đó mọi tập hồ sơ đã mở trong ngày thì trang bạn cần vẫn còn, nhưng bạn không tìm ra nữa. Bàn to hơn giúp được một thời gian, rồi bạn cũng chất đầy nó." },
        { type: "p", text: "**Context** chính là cái bàn: toàn bộ token được đưa vào khi model sinh ra đầu ra tiếp theo. Nó rộng hơn prompt của bạn rất nhiều:" },
        {
          type: "list",
          items: [
            "**System prompt**: phần chỉ dẫn.",
            "**Tool**: định nghĩa của chúng, cộng với mọi thứ chúng trả về.",
            "**Dữ liệu bên ngoài**: file, tài liệu, kết quả tìm kiếm.",
            "**Lịch sử hội thoại**: mọi lượt trước đó, kể cả những lần đi sai hướng.",
          ],
        },
        { type: "callout", tone: "analogy", title: "Một phân biệt cần nhớ", text: "Prompt engineering là viết chỉ dẫn cho tốt. Context engineering là chọn mọi thứ model nhìn thấy, và chọn lại ở từng bước. Prompt viết một lần; context của agent được dựng lại ở mỗi lần gọi." },
      ],
    },
    {
      id: "attention",
      kind: "deep-dive",
      title: "Vì sao nhiều context hơn có thể cho câu trả lời tệ hơn",
      blocks: [
        { type: "p", text: "Những benchmark giấu một thông tin trong văn bản dài rồi hỏi lại đã cho thấy một hiện tượng gọi là **context rot**: số token càng tăng, model nhớ lại thông tin trong context đó càng kém chính xác. Có model suy giảm nhẹ nhàng hơn model khác, nhưng theo bài viết, hiện tượng này xuất hiện ở tất cả." },
        { type: "p", text: "Bài viết mô tả điều này như một **ngân sách chú ý** (attention budget): mỗi token mới tiêu tốn một ít. Một nguyên nhân nằm ở kiến trúc. Trong transformer, mỗi token có thể chú ý đến mọi token khác, nên n token tạo ra n² quan hệ từng cặp. Theo phép tính của chúng tôi, 10.000 token tạo 100 triệu cặp, còn 20.000 token tạo 400 triệu. Văn bản dài gấp đôi, số quan hệ gấp bốn." },
        { type: "p", text: "Dữ liệu huấn luyện cũng góp phần: model thường gặp chuỗi ngắn nhiều hơn chuỗi dài, nên ít được luyện với các phụ thuộc trải dài trên một context rất lớn." },
        { type: "callout", tone: "warning", title: "Con dốc, không phải vách đá", text: "Không có con số token nào mà vượt qua là hỏng ngay, và model vẫn rất giỏi ở độ dài lớn. Chúng chỉ có thể kém chính xác hơn khi tìm chi tiết và suy luận trên khoảng cách xa. Vì vậy vấn đề rất dễ bị bỏ qua: không có lỗi nào hiện ra, câu trả lời chỉ kém đi một chút." },
      ],
    },
    {
      id: "anatomy",
      kind: "deep-dive",
      title: "Mỗi phần phải xứng đáng với chỗ của nó",
      blocks: [
        { type: "p", text: "Hãy bắt đầu từ những gì có mặt trong mọi lần gọi. Lãng phí ở đây phải trả giá ở từng bước." },
        {
          type: "table",
          caption: "Lời khuyên từ bài viết; dấu hiệu cảnh báo do chúng tôi diễn đạt.",
          columns: ["Thành phần", "Nên hướng tới", "Dấu hiệu cảnh báo"],
          rows: [
            ["System prompt", "Đúng “độ cao”: đủ cụ thể để dẫn hướng, đủ linh hoạt để model tự phán đoán", "Một mê cung if/else, hoặc chỉ “hãy hữu ích và chuyên nghiệp”"],
            ["Tool", "Một bộ nhỏ, ít chồng lấn, trả về kết quả tiết kiệm token", "Hai tool cùng trả lời được một yêu cầu"],
            ["Ví dụ", "Vài trường hợp tiêu biểu và đa dạng", "Danh sách dài mọi edge case từng được báo cáo"],
          ],
        },
        { type: "p", text: "Bài viết đưa ra một phép thử hay cho tool: nếu một kỹ sư không thể nói chắc nên dùng tool nào trong một tình huống, đừng mong agent làm tốt hơn." },
        { type: "p", text: "Với prompt, hãy bắt đầu bằng bản tối thiểu trên model tốt nhất hiện có, quan sát chỗ nó sai, rồi thêm chỉ dẫn hoặc ví dụ cho đúng những lỗi đó. Tối thiểu không nhất thiết là ngắn: agent vẫn cần đủ thông tin để hành xử như bạn muốn." },
      ],
    },
    {
      id: "retrieval",
      kind: "deep-dive",
      title: "Nạp ngay, hay lấy đúng lúc cần?",
      blocks: [
        { type: "p", text: "Bài viết định nghĩa agent rất đơn giản: LLM tự chủ dùng tool trong một vòng lặp. Vòng lặp đó cho bạn một lựa chọn: truy xuất dữ liệu liên quan trước khi model chạy, hoặc để agent tự lấy khi cần." },
        { type: "p", text: "Với truy xuất **just-in-time** (đúng lúc cần), context chỉ giữ các tham chiếu nhẹ như đường dẫn file, câu query lưu sẵn hay link, còn nội dung được agent nạp qua tool. Bạn cũng làm việc như vậy: bạn không học thuộc codebase, bạn nhớ thứ gì nằm ở đâu. Bản thân tham chiếu cũng mang thông tin. File `test_utils.py` trong `tests/` gợi ý một mục đích khác với file cùng tên trong `src/core_logic/`." },
        { type: "p", text: "Cách này không miễn phí. Khám phá lúc chạy chậm hơn đọc dữ liệu tính sẵn, và một agent thiếu tool tốt hoặc thiếu hướng dẫn có thể phí context vào những ngõ cụt. Vì thế nhiều hệ thống kết hợp cả hai. Ví dụ trong bài là Claude Code: các file `CLAUDE.md` được đưa vào context ngay từ đầu, còn `glob` và `grep` tìm những file khác khi cần." },
        { type: "callout", tone: "example", title: "Quy tắc bỏ túi (của chúng tôi)", text: "Nạp sẵn những gì nhỏ, ổn định và gần như lần nào cũng cần. Lấy đúng lúc những gì lớn, hay thay đổi, hoặc chỉ thỉnh thoảng mới cần." },
      ],
    },
    {
      id: "growth",
      kind: "explore",
      title: "Quan sát context phình ra",
      blocks: [
        { type: "p", text: "Dù truy xuất tốt, một task dài vẫn tích tụ lịch sử. Biểu đồ này theo dõi một agent qua 40 bước với bốn chiến lược. Hãy kéo thanh trượt, rồi chuyển từ tool dài dòng sang tool gọn." },
        { type: "interactive", widget: "chart", ref: "growth" },
        { type: "p", text: "Có ba điều đáng chú ý. **Giữ tất cả** tăng theo đường thẳng, lên khoảng 190k token với tool dài dòng. Chỉ riêng việc **xóa kết quả tool cũ** đã kéo xuống còn khoảng 50k, vì phần lớn dung lượng là output thô không ai đọc lại. **Compaction** vẽ hình răng cưa: tăng, tụt xuống, rồi lại tăng." },
        { type: "p", text: "Giờ hãy xem tool gọn. Giữ tất cả cũng chỉ dừng gần 70k và compaction không chạy lần nào. Cắt bớt những gì tool trả về thường là cải tiến rẻ nhất." },
        { type: "callout", tone: "warning", title: "Điều biểu đồ không cho thấy", text: "Cột sub-agent chỉ tính agent chính. Các sub-agent vẫn đọc toàn bộ tài liệu đó trong window riêng, và bạn vẫn trả tiền cho số token ấy. Sub-agent cô lập context; chúng không làm công việc trở nên miễn phí." },
      ],
    },
    {
      id: "long-horizon",
      kind: "deep-dive",
      title: "Ba cách vượt qua giới hạn của window",
      blocks: [
        { type: "p", text: "Có những task chạy hàng giờ và sinh ra nhiều token hơn bất kỳ window nào chứa nổi. Chờ window lớn hơn nghe hấp dẫn, nhưng bài viết dự đoán trong tương lai gần, window cỡ nào cũng vẫn bị nhiễu context. Bài viết mô tả ba kỹ thuật:" },
        {
          type: "list",
          items: [
            "**Compaction** (nén): tóm tắt cuộc hội thoại sắp chạm giới hạn, rồi tiếp tục trong một window mới bắt đầu bằng bản tóm tắt.",
            "**Ghi chú có cấu trúc**: agent thường xuyên ghi chú ra ngoài window, ví dụ vào file `NOTES.md`, và đọc lại sau.",
            "**Sub-agent**: agent chính giao các việc hẹp. Mỗi sub-agent làm trong window sạch và chỉ trả về bản tóm tắt cô đọng, thường 1.000 đến 2.000 token.",
          ],
        },
        { type: "p", text: "Mỗi kỹ thuật có một phiên bản hiệu quả và một phiên bản thất bại âm thầm. Hãy chạy thử cả hai:" },
        { type: "interactive", widget: "flow", ref: "longhorizon" },
        { type: "p", text: "Một ví dụ dễ nhớ về ghi chú trong bài: Claude chơi Pokémon. Sau khi context bị reset, agent đọc ghi chú của chính mình rồi tiếp tục những chuỗi luyện tập hay khám phá kéo dài hàng giờ." },
      ],
    },
    {
      id: "example",
      kind: "example",
      title: "Ví dụ cụ thể: agent migration",
      blocks: [
        { type: "p", text: "Quay lại với 30 service. Đoạn phác thảo này dựng lại context trước mỗi lần gọi model. Nó dùng biện pháp nhẹ nhất trước và để việc tóm tắt làm phương án cuối." },
        { type: "code", language: "ts", code: code.build, caption: "Phác thảo của chúng tôi: lần gọi nào cũng xóa kết quả cũ; chỉ compaction khi vượt ngưỡng." },
        { type: "p", text: "Để ý rằng kết quả bị xóa vẫn giữ lại đường dẫn. Nếu cần file đó, agent có thể đọc lại: truy xuất just-in-time áp dụng cho chính quá khứ của nó. Bài viết gọi việc xóa kết quả tool là một trong những dạng compaction an toàn và nhẹ tay nhất." },
        { type: "p", text: "Khi compaction thực sự chạy, prompt của nó quyết định thứ gì được sống sót:" },
        { type: "code", language: "text", code: code.prompt, caption: "Prompt compaction của chúng tôi. Dòng cuối ưu tiên giữ đủ." },
        { type: "p", text: "Cách làm này theo hướng bài viết mô tả ở Claude Code: giữ các quyết định kiến trúc, bug chưa xử lý và chi tiết triển khai, bỏ output tool dư thừa, rồi tiếp tục với bản tóm tắt cùng năm file truy cập gần nhất. Quyết định về billing được giữ ở hai nơi: trong bản tóm tắt và trong `NOTES.md`." },
      ],
    },
    {
      id: "tradeoffs",
      kind: "tradeoffs",
      title: "Cách từng kỹ thuật thất bại, và nên chọn cái nào",
      blocks: [
        {
          type: "table",
          caption: "Trường hợp phù hợp lấy từ bài viết; cách thất bại và dấu hiệu do chúng tôi diễn đạt.",
          columns: ["Kỹ thuật", "Hợp nhất với", "Thất bại thế nào", "Nhận ra bằng cách nào"],
          rows: [
            ["Compaction", "Hội thoại dài, trao đổi qua lại nhiều", "Một chi tiết nhỏ bị mất khi tóm tắt", "Agent lật lại hoặc làm trái một quyết định đã chốt"],
            ["Ghi chú", "Công việc lặp với các mốc rõ ràng", "Ghi chú lỗi thời hoặc không bao giờ được đọc", "Việc đã xong bị làm lại sau khi reset"],
            ["Sub-agent", "Nghiên cứu chia được thành các phần song song", "Trả về dữ liệu thô, hoặc các phần phụ thuộc lẫn nhau", "Context của agent chính vẫn lớn như cũ"],
            ["Truy xuất just-in-time", "Dữ liệu lớn hoặc thay đổi nhanh", "Agent lang thang vào ngõ cụt", "Tìm kiếm nhiều, đọc được ít thứ hữu ích"],
          ],
        },
        { type: "p", text: "Compaction khó tinh chỉnh nhất, vì thứ nó làm mất thường chỉ lộ ra tầm quan trọng rất lâu sau đó. Bài viết khuyên thử prompt compaction trên những trace phức tạp của agent: trước hết tối đa hóa **recall** (độ đầy đủ) để giữ được mọi thứ liên quan, sau đó cải thiện **precision** (độ chọn lọc) bằng cách bỏ phần thừa." },
        { type: "p", text: "Các kỹ thuật này kết hợp tốt với nhau. Nhưng hãy thêm từng cái một, khi bạn thấy đúng vấn đề mà nó giải quyết. Một agent mười bước với tool gọn có thể chẳng cần cái nào." },
      ],
    },
    {
      id: "quiz",
      kind: "quiz",
      title: "Kiểm tra mức độ hiểu bài",
      blocks: [
        {
          type: "quiz",
          questions: [
            {
              id: "q-window",
              prompt: "Agent của bạn bỏ sót chi tiết ở cuối các task dài. Đồng nghiệp đề xuất đổi sang model có window lớn gấp năm lần, ngoài ra không làm gì thêm. Câu trả lời nào hợp lý nhất?",
              correctOptionId: "b",
              options: [
                { id: "a", text: "Ý hay: chi tiết sẽ nằm vừa trong window nên sẽ được tìm thấy", feedback: "Nằm vừa không có nghĩa là được tìm thấy. Khả năng nhớ lại có xu hướng giảm khi context lớn lên, nên cùng lượng nhiễu đó trong window lớn hơn vẫn có thể che mất chi tiết." },
                { id: "b", text: "Có thể lùi được giới hạn, nhưng nhiễu vẫn còn: trước hết hãy xem cái gì đang lấp đầy context", feedback: "Đúng. Thứ khan hiếm là sự chú ý, không chỉ là chỗ chứa. Tìm xem thứ gì chiếm token, thường là kết quả tool cũ, rồi bỏ nó đi." },
                { id: "c", text: "Vô ích: vượt một độ dài nhất định là model ngừng hoạt động", feedback: "Sự suy giảm là con dốc, không phải vách đá. Model vẫn giỏi ở độ dài lớn, chỉ có thể kém chính xác hơn." },
              ],
            },
            {
              id: "q-first-step",
              prompt: "Trace cho thấy 80% context là output thô của các tool đã gọi từ lâu. Bạn thử gì đầu tiên?",
              correctOptionId: "a",
              options: [
                { id: "a", text: "Xóa kết quả tool cũ và giữ lại tham chiếu cho từng cái", feedback: "Đúng. Cách này nhắm thẳng vào phần chiếm chỗ, ít rủi ro, và agent có thể lấy lại kết quả nếu cần." },
                { id: "b", text: "Cứ năm bước lại tóm tắt toàn bộ cuộc hội thoại", feedback: "Nặng hơn và rủi ro hơn: mỗi lần tóm tắt đều có thể làm mất một quyết định. Hãy bắt đầu bằng biện pháp nhẹ hơn." },
                { id: "c", text: "Chia công việc cho năm sub-agent", feedback: "Có thể cô lập context, nhưng lại thêm chi phí và công điều phối cho một vấn đề chỉ cần dọn dẹp là xong." },
              ],
            },
            {
              id: "q-compaction",
              prompt: "Sau compaction, agent làm trái một quyết định đã đưa ra một giờ trước. Bạn sửa prompt compaction thế nào?",
              correctOptionId: "c",
              options: [
                { id: "a", text: "Yêu cầu tóm tắt ngắn hơn để model tập trung", feedback: "Càng ngắn thì chi tiết nhỏ càng dễ biến mất. Đó là nguyên nhân ở đây, không phải cách chữa." },
                { id: "b", text: "Bỏ compaction và giữ toàn bộ lịch sử", feedback: "Bạn sẽ lại chạm giới hạn window, và trên đường tới đó còn nhiều nhiễu hơn." },
                { id: "c", text: "Tối đa hóa recall trước (quyết định, lý do, bug còn mở), rồi cắt bớt dựa trên trace thật", feedback: "Chính xác. Giữ đủ những gì liên quan trước, rồi mới bỏ phần thừa. Ghi các quyết định quan trọng ra ghi chú là lớp bảo hiểm thứ hai." },
              ],
            },
            {
              id: "q-subagents",
              prompt: "Lợi ích chính của kiến trúc sub-agent là gì?",
              correctOptionId: "b",
              options: [
                { id: "a", text: "Tổng số token dùng ít hơn", feedback: "Thường là không. Mỗi sub-agent có thể dùng hàng chục nghìn token. Phần tiết kiệm nằm ở window của agent chính, không phải ở hóa đơn." },
                { id: "b", text: "Sự cô lập: phần khám phá chi tiết không lọt vào context của agent chính", feedback: "Chính xác. Agent chính nhận các bản tóm tắt cô đọng và dành sự chú ý cho việc tổng hợp." },
                { id: "c", text: "Bộ nhớ dùng chung, nên mọi agent đều thấy cùng chi tiết", feedback: "Ngược lại: mỗi agent có window sạch riêng. Nếu các phần liên tục cần chi tiết của nhau thì sub-agent không phù hợp." },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "interview",
      kind: "interview",
      title: "Tóm tắt cho phỏng vấn",
      blocks: [
        {
          type: "interview",
          pitchTitle: "Câu trả lời 30 giây",
          pitch: "Tôi coi context là một ngân sách chú ý có hạn. Context càng lớn, khả năng nhớ lại càng có xu hướng giảm, nên ở mỗi bước tôi muốn tập token nhỏ nhất mà giàu tín hiệu nhất. Tôi giữ system prompt và bộ tool ở mức tối thiểu, nạp sẵn dữ liệu nhỏ và ổn định, phần còn lại để agent lấy đúng lúc cần. Với task dài, tôi xóa kết quả tool cũ trước, rồi mới thêm compaction ưu tiên recall, ghi chú ngoài window cho quyết định và tiến độ, và sub-agent khi việc nghiên cứu chia được thành các phần song song. Tôi chỉ thêm từng thứ khi trace cho thấy vấn đề mà nó giải quyết.",
          keyPointsTitle: "Ý chính",
          keyPoints: [
            "Context là mọi thứ model nhìn thấy: prompt, tool, kết quả, dữ liệu và lịch sử.",
            "Context rot: token càng nhiều, khả năng nhớ lại càng giảm. Đó là con dốc, không phải vách đá.",
            "n token tạo ra n² quan hệ từng cặp, nên sự chú ý bị dàn mỏng hơn.",
            "Truy xuất kết hợp: nạp sẵn phần thiết yếu và ổn định, phần còn lại lấy đúng lúc qua tham chiếu.",
            "Task dài: xóa kết quả, compaction, ghi chú, giao việc, tùy theo nhu cầu.",
            "Sub-agent cô lập context; chúng không làm giảm tổng khối lượng công việc.",
          ],
          followUpsTitle: "Câu hỏi tiếp theo thường gặp",
          followUps: [
            { question: "Window một triệu token có làm chuyện này lỗi thời không?", answer: "Không. Nó dời giới hạn ra xa, nhưng token không liên quan vẫn tranh giành sự chú ý, và lần gọi nào bạn cũng trả giá bằng chi phí và độ trễ. Tôi sẽ dùng chỗ đó cho dữ liệu hữu ích, và vẫn chọn lọc." },
            { question: "Làm sao biết chiến lược context của bạn hiệu quả?", answer: "Tôi xây eval từ các task dài có thật, và cài sẵn ở đầu những thông tin chỉ quan trọng về sau. Rồi tôi so sánh tỷ lệ thành công, số token mỗi task và lượng việc bị làm lại, khi có và không có từng kỹ thuật, đồng thời đọc trace của các lần thất bại." },
            { question: "Khi nào bạn tránh dùng sub-agent?", answer: "Khi các phần phụ thuộc nhiều vào nhau, như nhiều thay đổi code gắn chặt với nhau. Lúc đó chi phí điều phối và chi tiết bị mất lớn hơn lợi ích của việc cô lập. Một agent có ghi chú thường đơn giản hơn." },
            { question: "RAG hay agentic search?", answer: "Thường là cả hai. Truy xuất tính sẵn thì nhanh và hợp với nội dung ổn định. Agentic search hợp với dữ liệu hay thay đổi, hoặc câu hỏi mà mỗi phát hiện lại định hướng lần tìm tiếp theo. Tôi sẽ bắt đầu với cách đơn giản nhất qua được eval." },
          ],
        },
      ],
    },
    {
      id: "sources",
      kind: "sources",
      title: "Nguồn",
      blocks: [
        { type: "p", text: "Bài học này là phần giải thích do chúng tôi tự viết. Câu trích dẫn được giữ nguyên văn từ nguồn bên dưới. Kịch bản migration, phép ví cái bàn, code, sơ đồ và biểu đồ (tính từ các tham số ghi bên dưới biểu đồ, không phải số đo) là minh họa của chúng tôi. Phần trả lời phỏng vấn cũng vậy, và có chỗ đi xa hơn nội dung bài viết." },
        { type: "sources" },
      ],
    },
  ],
};
