const USERS = [
  {
    id: "admin_001",
    username: "admin",
    password: "123456",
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
    password: "123456",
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
    password: "123456",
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
    password: "123456",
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
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ message: "Phương thức không được hỗ trợ." })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const username = String(body.username || "").trim();
    const password = String(body.password || "").trim();

    if (!username || !password) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ message: "Vui lòng nhập tên đăng nhập và mật khẩu." })
      };
    }

    const user = USERS.find(
      (item) => item.username === username && item.password === password
    );

    if (!user) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ message: "Thông tin đăng nhập không đúng." })
      };
    }

    const token = `demo-token-${user.id}`;

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        message: "Đăng nhập thành công.",
        token,
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
          role: user.role,
          department: user.department,
          email: user.email,
          phone: user.phone,
          position: user.position
        }
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        message: "Có lỗi xảy ra khi đăng nhập.",
        error: error.message
      })
    };
  }
};
