namespace server.Models.Movie
{
    public class MovieExpensesProcessDTO
    {
        public string? ID { get; set; } = null;
        public string? MovieCD { get; set; } = null;
        public string? RecordDate { get; set; } = null;
        public string? Remark { get; set; } = null;
        public string? ExpenseList { get; set; } = null;
        public string? Mode { get; set; } = null;
    }

    public class MovieExpensesGetDTO
    {
        public string? MovieCD { get; set; } = null;
    }

    public class MovieExpensesDetailGetDTO
    {
        public required string ID { get; set; }
    }
}