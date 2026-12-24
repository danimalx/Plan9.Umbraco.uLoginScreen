using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Plan9.ULoginScreen.Services;
using Umbraco.Cms.Api.Common.Filters;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Web.Common.Authorization;
using Umbraco.Cms.Web.Common.Routing;
using JsonOptionsNames = Umbraco.Cms.Core.Constants.JsonOptionsNames;

namespace Plan9.ULoginScreen.Controllers;

/// <summary>Reads and saves the settings for the Login Screen tab.</summary>
[ApiController]
[BackOfficeRoute(Constants.ApiRoute)]
[Authorize(Policy = AuthorizationPolicies.SectionAccessContent)]
[JsonOptionsName(JsonOptionsNames.BackOffice)]
[ApiExplorerSettings(IgnoreApi = true)]
public class LoginScreenSettingsController : ControllerBase
{
    private const int MaxTextLength = 100;
    private const int FolderSampleSize = 6;

    private readonly ILoginScreenSettingsService _settingsService;
    private readonly ILoginScreenMediaService _mediaService;

    public LoginScreenSettingsController(ILoginScreenSettingsService settingsService, ILoginScreenMediaService mediaService)
    {
        _settingsService = settingsService;
        _mediaService = mediaService;
    }

    [HttpGet("settings")]
    public LoginScreenSettings Get() => _settingsService.Get();

    [HttpPut("settings")]
    public async Task<IActionResult> Save(LoginScreenSettings settings)
    {
        if (await ValidateAsync(settings) is string error)
        {
            return Problem(title: "The login screen was not saved", detail: error, statusCode: StatusCodes.Status400BadRequest);
        }

        _settingsService.Save(settings);
        return Ok();
    }

    [HttpGet("folder/{key:guid}")]
    public Task<FolderImages> GetFolder(Guid key) => _mediaService.GetFolderImagesAsync(key, FolderSampleSize);

    private async Task<string?> ValidateAsync(LoginScreenSettings settings)
    {
        if (settings.LogoKey is Guid logo && await _mediaService.IsImageAsync(logo) is false)
        {
            return "The logo must be an image from the Media library.";
        }

        if (settings.MobileLogoKey is Guid mobileLogo && await _mediaService.IsImageAsync(mobileLogo) is false)
        {
            return "The mobile logo must be an image from the Media library.";
        }

        if (settings.BackgroundMode == BackgroundMode.Single
            && (settings.BackgroundImageKey is not Guid image || await _mediaService.IsImageAsync(image) is false))
        {
            return "Choose a background image from the Media library.";
        }

        if (settings.BackgroundMode == BackgroundMode.Folder
            && (settings.BackgroundFolderKey is not Guid folder || await _mediaService.IsFolderAsync(folder) is false))
        {
            return "Choose a folder of background images from the Media library.";
        }

        if (settings.Captions.WeekdayGreetings.Length != 7)
        {
            return "There must be one greeting for each day of the week.";
        }

        foreach (var text in LoginScreenCaptionsBuilder.AllTexts(settings.Captions))
        {
            if (LoginScreenCaptionsBuilder.ContainsMarkup(text))
            {
                return "Captions can't contain < or >.";
            }

            if (text?.Length > MaxTextLength)
            {
                return $"Captions can't be longer than {MaxTextLength} characters.";
            }
        }

        return null;
    }
}

/// <summary>Serves the captions to the login screen, before anyone has signed in.</summary>
[ApiController]
[BackOfficeRoute(Constants.ApiRoute)]
[AllowAnonymous]
[ApiExplorerSettings(IgnoreApi = true)]
public class LoginScreenCaptionsController : ControllerBase
{
    private readonly ILoginScreenSettingsService _settingsService;
    private readonly IRuntimeState _runtimeState;
    private readonly ILogger<LoginScreenCaptionsController> _logger;

    public LoginScreenCaptionsController(
        ILoginScreenSettingsService settingsService,
        IRuntimeState runtimeState,
        ILogger<LoginScreenCaptionsController> logger)
    {
        _settingsService = settingsService;
        _runtimeState = runtimeState;
        _logger = logger;
    }

    [HttpGet("captions.js")]
    public IActionResult GetCaptions()
    {
        Response.Headers.CacheControl = "no-store";
        return Content(LoginScreenCaptionsBuilder.BuildModule(GetSavedCaptions()), "text/javascript; charset=utf-8");
    }

    private LoginScreenCaptions GetSavedCaptions()
    {
        // The settings table may not exist yet while an install or upgrade is waiting to run.
        if (_runtimeState.Level != RuntimeLevel.Run)
        {
            return new LoginScreenCaptions();
        }

        try
        {
            return _settingsService.Get().Captions;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "uLoginScreen could not load the login captions.");
            return new LoginScreenCaptions();
        }
    }
}
