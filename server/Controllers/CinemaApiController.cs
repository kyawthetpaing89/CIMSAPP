using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.Data;
using server.Models;
using server.Models.Cinema;
using server.Utilities;

namespace server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CinemaApiController(IDataRepository<BaseModel> repo) : ControllerBase
    {
        private readonly IDataRepository<BaseModel> _cinemaRepo = repo;

        [Authorize]
        [HttpPost("get")]
        public async Task<IActionResult> GetCinema([FromBody] CinemaGetDTO cinema)
        {
            var parameters = Converter.DtoToParam(cinema);
            var response = await _cinemaRepo.ExecAsync<object>("sp_Cinema_Select", parameters, false);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "Cinema found", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }
    }
}