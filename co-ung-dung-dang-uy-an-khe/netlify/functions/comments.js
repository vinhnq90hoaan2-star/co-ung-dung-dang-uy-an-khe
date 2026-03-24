const COMMENTS = [
  {
    id: "comment_001",
    draftId: "draft_001",
    draftTitle: "Dự thảo nghị quyết về nhiệm vụ công tác quý II năm 2026",
    userId: "user_001",
    userName: "Nguyễn Văn A",
    content: "Đề nghị bổ sung rõ căn cứ pháp lý liên quan đến chương trình công tác năm 2026 để tăng tính chặt chẽ.",
    status: "reviewing",
    createdAt: "2026-03-18 09:15"
  },
  {
    id: "comment_002",
    draftId: "draft_001",
    draftTitle: "Dự thảo nghị quyết về nhiệm vụ công tác quý II năm 2026",
    userId: "user_002",
    userName: "Trần Thị B",
    content: "Mục 3 về chuyển đổi số nên viết ngắn gọn, tránh lặp ý với phần nhiệm vụ chung.",
    status: "responded",
    createdAt: "2026-03-18 10:05"
  },
  {
    id: "comment_003",
    draftId: "draft_001",
    draftTitle: "Dự thảo nghị quyết về nhiệm vụ công tác quý II năm 2026",
    userId: "user_003",
    userName: "Lê Văn Hiếu",
    content: "Đề nghị rà soát lại bố cục giữa phần đánh giá tình hình và phần nhiệm vụ trọng tâm.",
    status: "accepted",
    createdAt: "2026-03-19 15:10"
  },
  {
    id: "comment_004",
    draftId: "draft_002",
    draftTitle: "Dự thảo kế hoạch công tác tuyên truyền tháng 4 năm 2026",
    userId: "user_001",
    userName: "Nguyễn Văn A",
    content: "Nên bổ sung nội dung tuyên truyền về cải cách hành chính và chuyển đổi số ở cơ sở.",
    status: "submitted",
    createdAt: "2026-03-19 09:35"
  },
  {
    id: "comment_005",
    draftId: "draft_002",
    draftTitle: "Dự thảo kế hoạch công tác tuyên truyền tháng 4 năm 2026",
    userId: "user_002",
    userName: "Trần Thị B",
    content: "Đề nghị thống nhất cách dùng từ 'cán bộ, đảng viên và Nhân dân' trong toàn văn bản.",
    status: "reviewing",
    createdAt: "2026-03-19 11:20"
  },
  {
    id: "comment_006",
    draftId: "draft_003",
    draftTitle: "Dự thảo thông báo họp chi bộ thường kỳ tháng 4",
    userId: "user_003",
    userName: "Lê Văn Hiếu",
    content: "Đề nghị ghi rõ thời gian đảng viên có mặt trước giờ họp 15 phút.",
    status: "responded",
    createdAt: "2026-03-20 08:40"
  },
  {
    id: "comment_007",
    draftId: "draft_004",
    draftTitle: "Dự thảo báo cáo sơ kết công tác quý I năm 2026",
    userId: "user_001",
    userName: "Nguyễn Văn A",
    content: "Nội dung đánh giá kết quả cần bổ sung số liệu minh họa để tăng tính thuyết phục.",
    status: "accepted",
    createdAt: "2026-03-20 14:00"
  },
  {
    id: "comment_008",
    draftId: "draft_004",
    draftTitle: "Dự thảo báo cáo sơ kết công tác quý I năm 2026",
    userId: "user_002",
    userName: "Trần Thị B",
    content: "Phần hạn chế, tồn tại nên trình bày thành các gạch đầu dòng để rõ ý hơn.",
    status: "submitted",
    createdAt: "2026-03-20 14:25"
  },
  {
    id: "comment_009",
    draftId: "draft_005",
    draftTitle: "Dự thảo tờ trình về kiện toàn tổ công tác chuyển đổi số",
    userId: "user_003",
    userName: "Lê Văn Hiếu",
    content: "Đề nghị làm rõ tiêu chí lựa chọn thành viên tổ công tác trong phần đề xuất.",
    status: "responded",
    createdAt: "2026-03-15 10:30"
  },
  {
    id: "comment_010",
    draftId: "draft_005",
    draftTitle: "Dự thảo tờ trình về kiện toàn tổ công tác chuyển đổi số",
    userId: "user_001",
    userName: "Nguyễn Văn A",
    content: "Nên chuẩn hóa thể thức trình bày phần kính gửi theo mẫu văn bản hành chính hiện hành.",
    status: "accepted",
    createdAt: "2026-03-15 16:45"
  }
];

const USERS = [
  { id: "admin_001", fullName: "Quản trị hệ thống", role: "Admin" },
  { id: "user_001", fullName: "Nguyễn Văn A", role: "Người dùng" },
  { id: "user_002", fullName: "Trần Thị B", role: "Người dùng" },
  { id: "user_003", fullName: "Lê Văn Hiếu", role: "Người dùng" }
];

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS"
};

function getToken(event) {
  const auth = event.headers.authorization || event.headers.Authorization || "";
  return auth.startsWith("Bearer ") ? auth.replace("Bearer ", "").trim() : "";
}

function getCurrentUser(event) {
  const token = getToken(event);
  if (!token || !token.startsWith("demo-token-")) return null;
  const userId = token.replace("demo-token-", "");
  return USERS.find((user) => user.id === userId) || null;
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  }

  const currentUser = getCurrentUser(event);
  if (!currentUser) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ message: "Bạn chưa đăng nhập." })
    };
  }

  try {
    if (event.httpMethod === "GET") {
      const params = event.queryStringParameters || {};
      const draftId = params.draftId || "";
      const status = params.status || "";
      const mine = params.mine === "1";

      let items = [...COMMENTS];

      if (draftId) {
        items = items.filter((item) => item.draftId === draftId);
      }

      if (status) {
        items = items.filter((item) => item.status === status);
      }

      if (mine && currentUser.role !== "Admin") {
        items = items.filter((item) => item.userId === currentUser.id);
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ items })
      };
    }

    if (event.httpMethod === "POST") {
      const body = JSON.parse(event.body || "{}");
      const draftId = String(body.draftId || "").trim();
      const draftTitle = String(body.draftTitle || "").trim();
      const content = String(body.content || "").trim();

      if (!draftId || !draftTitle || !content) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ message: "Thiếu thông tin góp ý." })
        };
      }

      const newComment = {
        id: `comment_${Date.now()}`,
        draftId,
        draftTitle,
        userId: currentUser.id,
        userName: currentUser.fullName,
        content,
        status: "submitted",
        createdAt: new Date().toISOString()
      };

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({
          message: "Gửi góp ý thành công (mô phỏng MVP, chưa lưu vĩnh viễn).",
          item: newComment
        })
      };
    }

    if (event.httpMethod === "PUT") {
      if (currentUser.role !== "Admin") {
        return {
          statusCode: 403,
          headers,
          body: JSON.stringify({ message: "Chỉ Admin mới được cập nhật trạng thái góp ý." })
        };
      }

      const body = JSON.parse(event.body || "{}");
      const id = String(body.id || "").trim();
      const status = String(body.status || "").trim();

      const allowed = ["submitted", "reviewing", "responded", "accepted"];
      if (!id || !allowed.includes(status)) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ message: "Dữ liệu cập nhật trạng thái không hợp lệ." })
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          message: "Cập nhật trạng thái góp ý thành công (mô phỏng MVP, chưa lưu vĩnh viễn).",
          item: {
            id,
            status,
            updatedAt: new Date().toISOString()
          }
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
        message: "Có lỗi khi xử lý góp ý.",
        error: error.message
      })
    };
  }
};
