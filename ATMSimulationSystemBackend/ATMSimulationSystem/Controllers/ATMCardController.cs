using ATMSimulationSystem.DTOs.AccountDTOs;
using ATMSimulationSystem.DTOs.ATMCardDTO;
using ATMSimulationSystem.DTOs.ATMCardDTOs;
using ATMSimulationSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
public class ATMCardController : ControllerBase
{
    private readonly IATMCardService _cardService;

    public ATMCardController(IATMCardService cardService)
    {
        _cardService = cardService;
    }
    [Authorize(Roles = "Manager")]
    [HttpPost]
    public async Task<ActionResult> CreateCard(CreateATMCardDTO dto)
    {
        await _cardService.CreateCardAsync(dto);
        return Ok("Card created successfully.");
    }
    [Authorize(Roles = "Manager")]
    [HttpGet("account/{accountNumber}")]
    public async Task<ActionResult<GetAllATMCardDTO?>> GetCard(string accountNumber)
    {
        var card = await _cardService.GetCardByAccountAsync(accountNumber);
        if (card == null) return NotFound();
        return Ok(card);
    }
    [HttpGet("card/{atmcardnumber}")]
    public async Task<ActionResult<GetAllATMCardDTO?>> GetCardDetails(string atmcardnumber)
    {
        var card = await _cardService.GetCardDetails(atmcardnumber);
        return Ok(card);
    }
    [HttpGet]
    public async Task<ActionResult<IEnumerable<GetAllATMCardDTO>>> GetAllCard()
    {
        var cards = await _cardService.GetAllCardDetailsAsync();
        return Ok(cards);
    }
    [Authorize(Roles = "Manager")]
    [HttpPut]
    public async Task<ActionResult> UpdateATMCardAsyncusingDTO(UpdateATMCardDTO dto)
    {
        await _cardService.UpdateATMCardAsync(dto);
        return Ok();
    }
}