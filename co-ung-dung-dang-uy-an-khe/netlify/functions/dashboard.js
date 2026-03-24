const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, OPTIONS"
};

function isLoggedIn(event) {
  const auth = event.headers.authorization || event.headers.Authorization || "";
  return auth.startsWith("Bearer demo-token-");
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  }

  if (!isLoggedIn(event)) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ message: "Bạn chưa đăng nhập." })
    };
  }

  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ message: "Phương thức không được hỗ trợ." })
    };
  }

  try {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        stats: {
          totalDrafts: 5,
          totalComments: 10,
          totalUsers: 4,
          totalAIChats: 5
        },
        draftStatus: {
          draft: 1,
          collecting: 2,
          closed: 1,
          issued: 1
        },
        commentStatus: {
          submitted: 2,
          reviewing: 3,
          responded: 3,
          accepted: 2
        },
        recentActivities: [
          {
            time: "2026-03-22 11:20",
            text: "Cập nhật dự thảo thông báo họp chi bộ thường kỳ tháng 4"
          },
          {
            time: "2026-03-21 16:40",
            text: "Khóa góp ý dự thảo báo cáo sơ kết công tác quý I năm 2026"
          },
          {
            time: "2026-03-20 10:10",
            text: "Người dùng gửi yêu cầu AI soạn thông báo họp chi bộ"
          }
        ]
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        message: "Không thể lấy dữ liệu dashboard.",
        error: error.message
      })
    };
  }
};
