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
  "Access-Control-Allow-Methods": "GET, OPTIONS"
};

function getToken(event) {
  const auth = event.headers.authorization || event.headers.Authorization || "";
  return auth.startsWith("Bearer ") ? auth.replace("Bearer ", "").trim() : "";
}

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
    const token = getToken(event);

    if (!token || !token.startsWith("demo-token-")) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ message: "Phiên đăng nhập không hợp lệ." })
      };
    }

    const userId = token.replace("demo-token-", "");
    const user = USERS.find((item) => item.id === userId);

    if (!user) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ message: "Không tìm thấy người dùng." })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ user })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        message: "Không thể lấy thông tin người dùng.",
        error: error.message
      })
    };
  }
};
