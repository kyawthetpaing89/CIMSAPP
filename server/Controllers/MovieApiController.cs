using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.Data;
using server.Models;
using server.Models.Movie;
using server.Utilities;

namespace server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MovieApiController(IDataRepository<BaseModel> repo) : ControllerBase
    {
        private readonly IDataRepository<BaseModel> _movieRepo = repo;

        [Authorize]
        [HttpPost("get")]
        public async Task<IActionResult> GetMovie([FromBody] MovieGetDTO movie)
        {
            var parameters = Converter.DtoToParam(movie);
            var response = await _movieRepo.ExecAsync<MovieGetResponseDTO>("sp_Movie_Select", parameters, false);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "Movie found", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }

        [Authorize]
        [HttpPost("getmovieshowplan")]
        public async Task<IActionResult> GetMovieShowPlan([FromBody] MovieShowPlanGetDTO movie)
        {
            var parameters = Converter.DtoToParam(movie);
            var response = await _movieRepo.ExecAsync<object>("sp_MovieShowPlan_Select", parameters, false);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "Movie found", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }

        [Authorize]
        [HttpPost("getmovieincomeshowplan")]
        public async Task<IActionResult> GetMovieIncomeShowPlan([FromBody] MovieIncomeShowPlanGetDTO movie)
        {
            var parameters = Converter.DtoToParam(movie);
            var response = await _movieRepo.ExecAsync<object>("sp_MovieIncome_ShowPlanSelect", parameters, false);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "Movie found", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }

        [Authorize]
        [HttpPost("movieincomebygroup")]
        public async Task<IActionResult> GetMovieIncomeByGroup([FromBody] MovieIncomeByGroup movie)
        {
            var parameters = Converter.DtoToParam(movie);
            var response = await _movieRepo.ExecAsync<object>("sp_MovieIncome_SelectbyGroup", parameters, false);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "Movie found", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }

        [Authorize]
        [HttpPost("getmovieshowplandetail")]
        public async Task<IActionResult> GetMovieShowPlanDetail([FromBody] MovieShowPlanDetailGetDTO movie)
        {
            var parameters = Converter.DtoToParam(movie);
            var response = await _movieRepo.ExecAsync<object>("sp_MovieShowPlanDetail_Select", parameters, false);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "Movie found", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }

        [Authorize]
        [HttpPost("movieincomeprocess")]
        public async Task<IActionResult> MovieIncomeProcess([FromBody] MovieIncomeProcessDTO movie)
        {
            var validationResponse = ValidationHelper.ValidateModel(ModelState);
            if (validationResponse != null)
                return validationResponse;

            var parameters = Converter.DtoToParam(movie);
            var response = await _movieRepo.ExecAsync<object>("sp_MovieIncome_Process", parameters, false);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "လုပ်ဆောင်မှု အောင်မြင်ပါသည်။", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }

        [Authorize]
        [HttpPost("movieshowplanprocess")]
        public async Task<IActionResult> MovieShowPlanProcess([FromBody] MovieShowPlanProcessDTO movie)
        {
            var validationResponse = ValidationHelper.ValidateModel(ModelState);
            if (validationResponse != null)
                return validationResponse;

            var parameters = Converter.DtoToParam(movie);
            var response = await _movieRepo.ExecAsync<object>("sp_MovieShowPlan_Process", parameters, false);

            if (response.Status)
            {
                return Ok(new ApiResponse<object>(true, "လုပ်ဆောင်မှု အောင်မြင်ပါသည်။", response.Data));
            }
            else
            {
                return StatusCode(500, response);
            }
        }
    }
}