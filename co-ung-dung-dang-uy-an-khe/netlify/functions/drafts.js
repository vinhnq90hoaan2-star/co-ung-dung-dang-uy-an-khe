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
    commentCount: 3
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
    commentCount: 2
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
    commentCount: 1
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
    commentCount: 2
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
    commentCount: 2
  }
];

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS"
};

function getUser(event) {
  const auth = event.headers.authorization || event.headers.Authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.replace("Bearer ", "").trim() : "";
  const id = token.replace("demo-token-", "");
  if (!id) return null;
  if (id === "admin_001") return { id, role: "Admin" };
  return { id, role: "Người dùng" };
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  }

  const user = getUser(event);
  if (!user) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ message: "Bạn chưa đăng nhập." })
    };
  }

  try {
    if (event.httpMethod === "GET") {
      const params = event.queryStringParameters || {};
      const status = params.status || "";
      const keyword = (params.keyword || "").toLowerCase();

      let result = [...DRAFTS];

      if (status) {
        result = result.filter((item) => item.status === status);
      }

      if (keyword) {
        result = result.filter(
          (item) =>
            item.title.toLowerCase().includes(keyword) ||
            item.code.toLowerCase().includes(keyword) ||
            item.type.toLowerCase().includes(keyword)
        );
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ items: result })
      };
    }

    if (event.httpMethod === "POST") {
      if (user.role !== "Admin") {
        return {
          statusCode: 403,
          headers,
          body: JSON.stringify({ message: "Bạn không có quyền thực hiện thao tác này." })
        };
      }

      const body = JSON.parse(event.body || "{}");
      const title = String(body.title || "").trim();
      const type = String(body.type || "").trim();
      const summary = String(body.summary || "").trim();

      if (!title || !type || !summary) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ message: "Thiếu thông tin dự thảo." })
        };
      }

      const newDraft = {
        id: `draft_${Date.now()}`,
        title,
        code: `DT-${Date.now()}`,
        type,
        status: "draft",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        author: "Admin",
        summary,
        commentCount: 0
      };

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({
          message: "Tạo dự thảo thành công (mô phỏng MVP, chưa lưu vĩnh viễn).",
          item: newDraft
        })
      };
    }

    if (event.httpMethod === "PUT") {
      if (user.role !== "Admin") {
        return {
          statusCode: 403,
          headers,
          body: JSON.stringify({ message: "Bạn không có quyền cập nhật dự thảo." })
        };
      }

      const body = JSON.parse(event.body || "{}");
      if (!body.id) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ message: "Thiếu mã dự thảo." })
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          message: "Cập nhật dự thảo thành công (mô phỏng MVP, chưa lưu vĩnh viễn).",
          item: {
            ...body,
            updatedAt: new Date().toISOString()
          }
        })
      };
    }

    if (event.httpMethod === "DELETE") {
      if (user.role !== "Admin") {
        return {
          statusCode: 403,
          headers,
          body: JSON.stringify({ message: "Bạn không có quyền xóa dự thảo." })
        };
      }

      const id = event.queryStringParameters?.id;
      if (!id) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ message: "Thiếu mã dự thảo cần xóa." })
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          message: "Xóa dự thảo thành công (mô phỏng MVP, chưa lưu vĩnh viễn).",
          id
        })
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ message: "Phương thức không được hỗ trợ." })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        message: "Có lỗi xảy ra khi xử lý dự thảo.",
        error: error.message
      })
    };
  }
};
