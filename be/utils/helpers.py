def success_response(message, data=None):
    """성공 응답 생성"""
    response = {"message": message}
    if data:
        response["data"] = data
    return response

def error_response(message, code=400):
    """에러 응답 생성"""
    return {"error": message}, code
