namespace server.Models.Movie
{
    public class MovieIncomeByGroup
    {
        public required string MovieCD { get; set; }
        public required string CategoryCD { get; set; }
        public required string FromDate { get; set; }
        public required string ToDate { get; set; }
    }
}