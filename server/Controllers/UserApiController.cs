using Microsoft.AspNetCore.Mvc;
using server.Data;
using server.Models;
using server.Models.User;
using server.Services;
using server.Utilities;

namespace server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserApiController(IDataRepository<BaseModel> repo, ITokenService tokenService) : ControllerBase
    {
        private readonly IDataRepository<BaseModel> _userRepo = repo;
        private readonly ITokenService _tokenService = tokenService;

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] UserLoginRequestDTO user)
        {
            var validationResponse = ValidationHelper.ValidateModel(ModelState);
            if (validationResponse != null)
                return validationResponse;

            var parameters = Converter.DtoToParam(user);
            var response = await _userRepo.ExecAsync<UserLoginResponseDTO>("sp_Users_LoginCheck", parameters, false);

            if (response.Status == true)
            {
                if (response.Data != null && response.Data.Count != 0)
                {
                    var accessToken = _tokenService.GenerateAccessToken(user.LoginID);
                    var refreshToken = _tokenService.GenerateRefreshToken();
                    var refreshTokenExpiredDate = DateTime.UtcNow.AddYears(1);

                    UserRefreshTokenUpdateDTO userRefreshToken = new()
                    {
                        LoginID = user.LoginID,
                        DeviceID = user.DeviceID,
                        RefreshToken = refreshToken,
                        RefreshTokenExpiredDate = refreshTokenExpiredDate
                    };

                    var paramUserRefreshToken = Converter.DtoToParam(userRefreshToken);

                    await _userRepo.ExecAsync<UserRefreshTokenUpdateDTO>("sp_Users_UpdateRefreshToken", paramUserRefreshToken, false);

                    // Store refresh token in a HttpOnly Secure cookie (prevents XSS attacks)
                    Response.Cookies.Append("refreshToken", refreshToken, new CookieOptions
                    {
                        HttpOnly = true,
                        Secure = false,
                        SameSite = SameSiteMode.Lax,
                        Expires = refreshTokenExpiredDate
                    });

                    return Ok(new ApiResponse<object>(true, "Login successful", new { accessToken, user = response.Data[0] }));
                }
                else
                {
                    return Unauthorized(new ApiResponse<object>(false, "Login failed. Invalid credentials.", ""));
                }
            }
            else
            {
                return StatusCode(500, response);
            }
        }

        [HttpPost("refreshtoken")]
        public async Task<IActionResult> RefreshToken(RefreshTokenRequestDTO token)
        {
            if (!Request.Cookies.TryGetValue("refreshToken", out var refreshToken))
                return Unauthorized(new ApiResponse<object>(false, "Refresh token not found.", null));

            var parameters = new { RefreshToken = refreshToken };
            var response = await _userRepo.ExecAsync<UserLoginResponseDTO>("sp_Users_GetByRefreshToken", parameters, false);

            if (response.Status == true)
            {
                if (response.Data != null && response.Data.Count != 0)
                {
                    var user = response.Data[0];
                    // Generate a new access token
                    var newAccessToken = _tokenService.GenerateAccessToken(user.LoginID);
                    var newRefreshToken = _tokenService.GenerateRefreshToken();

                    UserRefreshTokenUpdateDTO userRefreshToken = new()
                    {
                        LoginID = user.LoginID,
                        DeviceID = token.DeviceID,
                        RefreshToken = newRefreshToken,
                        RefreshTokenExpiredDate = DateTime.UtcNow.AddYears(1)
                    };

                    var paramUserRefreshToken = Converter.DtoToParam(userRefreshToken);
                    await _userRepo.ExecAsync<UserRefreshTokenUpdateDTO>("sp_Users_UpdateRefreshToken", paramUserRefreshToken, false);

                    Response.Cookies.Append("refreshToken", newRefreshToken, new CookieOptions
                    {
                        HttpOnly = true,
                        Secure = false,
                        SameSite = SameSiteMode.Lax,
                        Expires = DateTime.UtcNow.AddYears(1)
                    });

                    return Ok(new ApiResponse<object>(true, "Token refreshed successfully.", new { accessToken = newAccessToken }));
                }
                else
                {
                    return Unauthorized(new ApiResponse<object>(false, "Invalid or expired refresh token.", null));
                }
            }
            else
            {
                return Unauthorized(new ApiResponse<object>(false, "Invalid or expired refresh token.", null));
            }
        }

        [HttpGet("logout")]
        public async Task<IActionResult> Logout()
        {
            if (Request.Cookies.TryGetValue("refreshToken", out var refreshToken))
            {
                Response.Cookies.Delete("refreshToken");

                UserRefreshTokenDeleteDTO userRefreshToken = new()
                {
                    RefreshToken = refreshToken
                };
                var paramUserRefreshToken = Converter.DtoToParam(userRefreshToken);
                await _userRepo.ExecAsync<object>("sp_Users_DeleteRefreshToken", paramUserRefreshToken, false);
                return Ok(new ApiResponse<object>(true, "Logged out successfully.", null));
            }

            return Ok(new ApiResponse<object>(true, "Logged out successfully.", null));

        }

        [HttpPost("moblie/login")]
        public async Task<IActionResult> MoblieLogin([FromBody] UserLoginRequestDTO user)
        {
            var validationResponse = ValidationHelper.ValidateModel(ModelState);
            if (validationResponse != null)
                return validationResponse;

            var parameters = Converter.DtoToParam(user);
            var response = await _userRepo.ExecAsync<UserLoginResponseDTO>("sp_Users_LoginCheck", parameters, false);

            if (response.Status == true)
            {
                if (response.Data != null && response.Data.Count != 0)
                {
                    var accessToken = _tokenService.GenerateAccessToken(user.LoginID);
                    return Ok(new ApiResponse<object>(true, "Login successful", new { accessToken, user = response.Data[0] }));
                }
                else
                {
                    return Unauthorized(new ApiResponse<object>(false, "Login failed. Invalid credentials.", ""));
                }
            }
            else
            {
                return StatusCode(500, response);
            }
        }

    }
}