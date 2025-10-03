

namespace server.Models.Movie
{
    public class MovieShowPlanProcessDTO
    {
        public required string MovieCD { get; set; }
        public required string WeekNo { get; set; }
        public string? FromDate { get; set; }
        public string? ToDate { get; set; }
        public required string CinemaJson { get; set; }
        public required string LoginID { get; set; }
    }
}