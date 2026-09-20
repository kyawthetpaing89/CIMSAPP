using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace server.Models
{
    public class MovieModel
    {
        public class MovieProcessDTO
        {

            public required string Mode { get; set; }
            public string? MovieCD { get; set; } = "";
            public required string MovieName { get; set; }
            public required bool ActiveFlg { get; set; }
            public required string LoginID { get; set; }

        }

        public class MovieActiveFlgChangeDTO
        {
            public required string MovieCD { get; set; }
            public required string ActiveFlg { get; set; }
            public required string UserCD { get; set; }

        }
    }
}