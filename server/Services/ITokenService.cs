namespace server.Services
{
    public interface ITokenService
    {
        string GenerateAccessToken(string userID);
        string GenerateRefreshToken();
    }
}