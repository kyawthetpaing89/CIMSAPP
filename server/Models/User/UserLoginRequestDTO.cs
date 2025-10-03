
namespace server.Models.User
{
    public class UserLoginRequestDTO
    {
        public required string LoginID { get; set; }
        public required string Password { get; set; }
        public required string DeviceID { get; set; }

    }
}