namespace server.Models
{
    public class TicketModel
    {
        public class TicketAgentsProcessDTO
        {

            public required string Mode { get; set; }
            public string? TicketID { get; set; } = "";
            public required string TicketDate { get; set; }
            public required string TicketTime { get; set; }
            public required string _2D3D { get; set; }
            public required string AgentCD { get; set; }
            public required string DetailJson { get; set; }
            public required string SubmittedBy { get; set; }

        }
        public class TicketAgentsDetailDTO
        {
            public required string TicketDate { get; set; }
            public required string TicketTime { get; set; }

        }

        public class TicketBookiesDirectProcessDTO
        {

            public required string Mode { get; set; }
            public string? TicketID { get; set; } = "";
            public required string TicketAgentID { get; set; }
            public required string TicketDate { get; set; }
            public required string TicketTime { get; set; }
            public required string _2D3D { get; set; }
            public required string BookieCD { get; set; }
            public required string SubmittedBy { get; set; }
        }
    }
}