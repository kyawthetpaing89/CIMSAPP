namespace server.Models.Movie
{
    public class MovieGetResponseDTO
    {
        public required string MovieCD { get; set; }
        public required string MovieName { get; set; }
        public string? Producer { get; set; }
    }
}