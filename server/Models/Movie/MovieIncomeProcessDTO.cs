namespace server.Models.Movie
{
    public class MovieIncomeProcessDTO
    {
        public required string MovieCD { get; set; }
        public required string CinemaCD { get; set; }
        public required string ShowDate { get; set; }
        public required string Amount { get; set; }
        public required int ShowNo { get; set; }
        public required string WeekNo { get; set; }
        public required bool CancelShow { get; set; }
        public required bool MaxAmount { get; set; }
        public required string LoginID { get; set; }
    }
}