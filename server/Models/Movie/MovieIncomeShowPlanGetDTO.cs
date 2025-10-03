namespace server.Models.Movie
{
    public class MovieIncomeShowPlanGetDTO
    {
        public required string MovieCD { get; set; }
        public required string ShowDate { get; set; }
        public required string WeekNo { get; set; }
    }
}