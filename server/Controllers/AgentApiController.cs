using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.Data;
using server.Models;
using server.Services;
using server.Utilities;
using static server.Models.AgentModel;

namespace server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AgentApiController(IDataRepository<BaseModel> repo) : ControllerBase
    {
        private readonly IDataRepository<BaseModel> _agentRepo = repo;

        [Authorize]
        [HttpPost("get")]
        public async Task<IActionResult> GetMovie([FromBody] AgentGetDTO agent)
        {
            var parameters = Converter.DtoToParam(agent);
            var response = await _agentRepo.ExecAsync<object>("sp_Agent_Select", parameters, false);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "Agent found", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }
    }
}