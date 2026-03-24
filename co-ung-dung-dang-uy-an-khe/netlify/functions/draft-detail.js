const DRAFTS = [
  {
    id: "draft_001",
    title: "Dự thảo nghị quyết về nhiệm vụ công tác quý II năm 2026",
    code: "NQ-DT-01/2026",
    type: "Nghị quyết",
    status: "collecting",
    createdAt: "2026-03-10 08:30",
    updatedAt: "2026-03-20 15:15",
    author: "Văn phòng Đảng ủy",
    summary: "Dự thảo nghị quyết xác định nhiệm vụ trọng tâm quý II năm 2026 của Đảng ủy phường.",
    content: `
Căn cứ chương trình công tác năm 2026 của Đảng ủy phường An Khê;

Căn cứ tình hình thực hiện nhiệm vụ quý I năm 2026;

Đảng ủy phường An Khê dự thảo nghị quyết về nhiệm vụ công tác quý II năm 2026 với các nội dung trọng tâm:
1. Tiếp tục nâng cao chất lượng sinh hoạt chi bộ.
2. Tăng cường công tác tuyên truyền, giáo dục chính trị tư tưởng.
3. Đẩy mạnh chuyển đổi số trong công tác quản lý, điều hành.
4. Tăng cường kiểm tra, giám sát việc thực hiện nhiệm vụ tại các chi bộ trực thuộc.
    `.trim()
  },
  {
    id: "draft_002",
    title: "Dự thảo kế hoạch công tác tuyên truyền tháng 4 năm 2026",
    code: "KH-DT-02/2026",
    type: "Kế hoạch",
    status: "draft",
    createdAt: "2026-03-12 10:00",
    updatedAt: "2026-03-18 09:45",
    author: "Ban Tuyên giáo",
    summary: "Kế hoạch triển khai nhiệm vụ tuyên truyền chính trị, tư tưởng trong tháng 4.",
    content: `
Mục đích:
- Nâng cao hiệu quả công tác tuyên truyền trong cán bộ, đảng viên.
- Tập trung định hướng dư luận xã hội đối với các nhiệm vụ trọng tâm của địa phương.

Nội dung:
1. Tuyên truyền nghị quyết, chỉ thị mới.
2. Tuyên truyền các hoạt động chào mừng ngày lễ lớn.
3. Phối hợp xây dựng chuyên mục thông tin cơ sở.
    `.trim()
  },
  {
    id: "draft_003",
    title: "Dự thảo thông báo họp chi bộ thường kỳ tháng 4",
    code: "TB-DT-03/2026",
    type: "Thông báo",
    status: "collecting",
    createdAt: "2026-03-14 14:15",
    updatedAt: "2026-03-22 11:20",
    author: "Văn phòng Đảng ủy",
    summary: "Thông báo dự kiến nội dung, thành phần và thời gian họp chi bộ thường kỳ.",
    content: `
Thông báo về việc tổ chức họp chi bộ thường kỳ tháng 4 năm 2026.

Thời gian: 14 giờ 00, ngày 05 tháng 04 năm 2026.
Địa điểm: Hội trường UBND phường An Khê.
Thành phần: Toàn thể đảng viên chi bộ.

Nội dung:
1. Đánh giá kết quả thực hiện nhiệm vụ tháng 3.
2. Triển khai nhiệm vụ trọng tâm tháng 4.
3. Thảo luận các nội dung chuyên đề.
    `.trim()
  },
  {
    id: "draft_004",
    title: "Dự thảo báo cáo sơ kết công tác quý I năm 2026",
    code: "BC-DT-04/2026",
    type: "Báo cáo",
    status: "closed",
    createdAt: "2026-03-05 09:10",
    updatedAt: "2026-03-21 16:40",
    author: "Văn phòng Đảng ủy",
    summary: "Báo cáo đánh giá kết quả triển khai nhiệm vụ quý I và phương hướng quý II.",
    content: `
Báo cáo sơ kết công tác quý I năm 2026 nêu rõ:
- Công tác xây dựng Đảng đạt nhiều kết quả tích cực.
- Công tác dân vận, kiểm tra, giám sát được triển khai đúng kế hoạch.
- Một số chỉ tiêu cần tiếp tục tập trung chỉ đạo trong quý II.
    `.trim()
  },
  {
    id: "draft_005",
    title: "Dự thảo tờ trình về kiện toàn tổ công tác chuyển đổi số",
    code: "TT-DT-05/2026",
    type: "Tờ trình",
    status: "issued",
    createdAt: "2026-02-28 08:00",
    updatedAt: "2026-03-16 17:05",
    author: "Ban Chỉ đạo Chuyển đổi số",
    summary: "Tờ trình đề xuất kiện toàn tổ công tác phục vụ triển khai nhiệm vụ chuyển đổi số tại phường.",
    content: `
Tờ trình đề nghị xem xét kiện toàn tổ công tác chuyển đổi số nhằm đáp ứng yêu cầu triển khai các nhiệm vụ chuyển đổi số giai đoạn 2026 - 2030.
    `.trim()
  }
];

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, OPTIONS"
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  }

  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ message: "Phương thức không được hỗ trợ." })
    };
  }

  try {
    const id = event.queryStringParameters?.id;
    if (!id) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ message: "Thiếu mã dự thảo." })
      };
    }

    const item = DRAFTS.find((draft) => draft.id === id);

    if (!item) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ message: "Không tìm thấy dự thảo." })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ item })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        message: "Không thể lấy chi tiết dự thảo.",
        error: error.message
      })
    };
  }
};
