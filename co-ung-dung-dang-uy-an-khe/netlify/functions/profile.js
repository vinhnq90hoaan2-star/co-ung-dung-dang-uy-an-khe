const USERS = [
  {
    id: "admin_001",
    username: "admin",
    fullName: "Quản trị hệ thống",
    role: "Admin",
    department: "Văn phòng Đảng ủy",
    email: "admin@ankhe.gov.vn",
    phone: "0905000001",
    position: "Quản trị hệ thống"
  },
  {
    id: "user_001",
    username: "nguyenvana",
    fullName: "Nguyễn Văn A",
    role: "Người dùng",
    department: "Ban Tuyên giáo",
    email: "nguyenvana@ankhe.gov.vn",
    phone: "0905000002",
    position: "Chuyên viên"
  },
  {
    id: "user_002",
    username: "tranthib",
    fullName: "Trần Thị B",
    role: "Người dùng",
    department: "Văn phòng Đảng ủy",
    email: "tranthib@ankhe.gov.vn",
    phone: "0905000003",
    position: "Chuyên viên tổng hợp"
  },
  {
    id: "user_003",
    username: "levanhieu",
    fullName: "Lê Văn Hiếu",
    role: "Người dùng",
    department: "Ủy ban Kiểm tra",
    email: "levanhieu@ankhe.gov.vn",
    phone: "0905000004",
    position: "Cán bộ phụ trách"
  }
];

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS"
};

function getCurrentUser(event) {
  const auth = event.headers.authorization || event.headers.Authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.replace("Bearer ", "").trim() : "";
  const userId = token.replace("demo-token-", "");
  return USERS.find((item) => item.id === userId) || null;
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
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ item: currentUser })
      };
    }

    if (event.httpMethod === "PUT") {
      const body = JSON.parse(event.body || "{}");

      const updated = {
        ...currentUser,
        fullName: body.fullName || currentUser.fullName,
        email: body.email || currentUser.email,
        phone: body.phone || currentUser.phone,
        department: body.department || currentUser.department,
        position: body.position || currentUser.position,
        updatedAt: new Date().toISOString()
      };

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          message: "Cập nhật hồ sơ thành công (mô phỏng MVP, chưa lưu vĩnh viễn).",
          item: updated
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
        message: "Không thể xử lý hồ sơ.",
        error: error.message
      })
    };
  }
};
