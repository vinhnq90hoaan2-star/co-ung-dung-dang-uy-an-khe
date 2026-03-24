const USERS = [
  {
    id: "admin_001",
    username: "admin",
    fullName: "Quản trị hệ thống",
    role: "Admin",
    department: "Văn phòng Đảng ủy",
    email: "admin@ankhe.gov.vn",
    phone: "0905000001",
    position: "Quản trị hệ thống",
    status: "active"
  },
  {
    id: "user_001",
    username: "nguyenvana",
    fullName: "Nguyễn Văn A",
    role: "Người dùng",
    department: "Ban Tuyên giáo",
    email: "nguyenvana@ankhe.gov.vn",
    phone: "0905000002",
    position: "Chuyên viên",
    status: "active"
  },
  {
    id: "user_002",
    username: "tranthib",
    fullName: "Trần Thị B",
    role: "Người dùng",
    department: "Văn phòng Đảng ủy",
    email: "tranthib@ankhe.gov.vn",
    phone: "0905000003",
    position: "Chuyên viên tổng hợp",
    status: "active"
  },
  {
    id: "user_003",
    username: "levanhieu",
    fullName: "Lê Văn Hiếu",
    role: "Người dùng",
    department: "Ủy ban Kiểm tra",
    email: "levanhieu@ankhe.gov.vn",
    phone: "0905000004",
    position: "Cán bộ phụ trách",
    status: "active"
  }
];

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS"
};

function getRole(event) {
  const auth = event.headers.authorization || event.headers.Authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.replace("Bearer ", "").trim() : "";
  if (token === "demo-token-admin_001") return "Admin";
  return "Người dùng";
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  }

  const role = getRole(event);

  if (role !== "Admin") {
    return {
      statusCode: 403,
      headers,
      body: JSON.stringify({ message: "Bạn không có quyền truy cập danh sách người dùng." })
    };
  }

  try {
    if (event.httpMethod === "GET") {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ items: USERS })
      };
    }

    if (event.httpMethod === "POST") {
      const body = JSON.parse(event.body || "{}");
      if (!body.username || !body.fullName) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ message: "Thiếu thông tin người dùng." })
        };
      }

      const item = {
        id: `user_${Date.now()}`,
        username: body.username,
        fullName: body.fullName,
        role: body.role || "Người dùng",
        department: body.department || "",
        email: body.email || "",
        phone: body.phone || "",
        position: body.position || "",
        status: "active"
      };

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({
          message: "Tạo người dùng thành công (mô phỏng MVP, chưa lưu vĩnh viễn).",
          item
        })
      };
    }

    if (event.httpMethod === "PUT") {
      const body = JSON.parse(event.body || "{}");
      if (!body.id) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ message: "Thiếu mã người dùng." })
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          message: "Cập nhật người dùng thành công (mô phỏng MVP, chưa lưu vĩnh viễn).",
          item: body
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
        message: "Không thể xử lý người dùng.",
        error: error.message
      })
    };
  }
};
