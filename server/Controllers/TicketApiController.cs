using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.Data;
using server.Models;
using server.Utilities;
using static server.Models.TicketModel;
using Microsoft.AspNetCore.SignalR;
using server.Hubs;

namespace server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TicketApiController(IDataRepository<BaseModel> repo, IHubContext<TicketHub> hubContext) : ControllerBase
    {

        private readonly IDataRepository<BaseModel> _ticketRepo = repo;
        private readonly IHubContext<TicketHub> _hubContext = hubContext;

        [Authorize]
        [HttpPost("ticketagentsprocess")]
        public async Task<IActionResult> TicketAgentsProcess([FromBody] TicketAgentsProcessDTO ticket)
        {
            var validationResponse = ValidationHelper.ValidateModel(ModelState);
            if (validationResponse != null)
                return validationResponse;

            var parameters = Converter.DtoToParam(ticket);
            var response = await _ticketRepo.ExecAsync<object>("sp_2d3d_TicketAgents_Process", parameters, true);

            if (response.Status)
            {
                // ✅ Notify all connected clients to refresh
                await _hubContext.Clients.All.SendAsync("ReceiveTicketUpdate");

                return Ok(new ApiResponse<object>(true, "လုပ်ဆောင်မှု အောင်မြင်ပါသည်။", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }

        [Authorize]
        [HttpPost("ticketagentsdetailselect")]
        public async Task<IActionResult> TicketAgentsDetailSelect([FromBody] TicketAgentsDetailDTO ticket)
        {
            var validationResponse = ValidationHelper.ValidateModel(ModelState);
            if (validationResponse != null)
                return validationResponse;

            var parameters = Converter.DtoToParam(ticket);
            var response = await _ticketRepo.ExecAsync<object>("sp_2d3d_TicketAgentsDetails_Select", parameters, true);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "Data Found!", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }

        [Authorize]
        [HttpPost("ticketbookiesdirectsprocess")]
        public async Task<IActionResult> TicketBookiesDirectProcess([FromBody] TicketBookiesDirectProcessDTO ticket)
        {
            var validationResponse = ValidationHelper.ValidateModel(ModelState);
            if (validationResponse != null)
                return validationResponse;

            var parameters = Converter.DtoToParam(ticket);
            var response = await _ticketRepo.ExecAsync<object>("sp_2d3d_TicketBookies_DirectProcess", parameters, true);

            if (response.Status)
            {
                // ✅ Notify all connected clients to refresh
                await _hubContext.Clients.All.SendAsync("ReceiveTicketUpdate");

                return Ok(new ApiResponse<object>(true, "လုပ်ဆောင်မှု အောင်မြင်ပါသည်။", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }

    }
}