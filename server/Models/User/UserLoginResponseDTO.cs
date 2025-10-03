namespace server.Models.User
{
    public class UserLoginResponseDTO
    {
        public required string LoginID { get; set; }
        public required string UserName { get; set; }
        public required string RefreshTokenExipiredDate { get; set; }
    }
}