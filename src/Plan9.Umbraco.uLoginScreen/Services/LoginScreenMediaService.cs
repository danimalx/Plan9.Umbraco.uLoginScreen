using Umbraco.Cms.Core.Media;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Cms.Core.PublishedCache;
using Umbraco.Cms.Core.Routing;
using Umbraco.Cms.Core.Services.Navigation;
using Umbraco.Cms.Core.Web;
using Umbraco.Cms.Core;

namespace Plan9.ULoginScreen.Services;

public interface ILoginScreenMediaService
{
    /// <summary>Gets whether the key is an image that is in the Media library and not in the recycle bin.</summary>
    Task<bool> IsImageAsync(Guid key);

    Task<bool> IsFolderAsync(Guid key);

    Task<FolderImages> GetFolderImagesAsync(Guid folderKey, int sampleSize);

    Task<string?> GetLogoUrlAsync(LoginScreenSettings settings);

    /// <summary>Gets the logo for small screens, which is the main logo unless a mobile one is set.</summary>
    Task<string?> GetMobileLogoUrlAsync(LoginScreenSettings settings);

    Task<string?> GetBackgroundUrlAsync(LoginScreenSettings settings);
}

internal class LoginScreenMediaService : ILoginScreenMediaService
{
    private const string FolderAlias = "Folder";

    // Shown by browsers but left alone by the image resizer.
    private static readonly string[] UnresizedExtensions = ["svg", "avif"];

    private readonly IPublishedMediaCache _mediaCache;
    private readonly IMediaNavigationQueryService _navigation;
    private readonly IPublishedUrlProvider _urlProvider;
    private readonly IImageUrlGenerator _imageUrlGenerator;
    private readonly IUmbracoContextFactory _umbracoContextFactory;

    public LoginScreenMediaService(
        IPublishedMediaCache mediaCache,
        IMediaNavigationQueryService navigation,
        IPublishedUrlProvider urlProvider,
        IImageUrlGenerator imageUrlGenerator,
        IUmbracoContextFactory umbracoContextFactory)
    {
        _mediaCache = mediaCache;
        _navigation = navigation;
        _urlProvider = urlProvider;
        _imageUrlGenerator = imageUrlGenerator;
        _umbracoContextFactory = umbracoContextFactory;
    }

    public async Task<bool> IsImageAsync(Guid key) => await GetImageUrlAsync(key) is not null;

    public async Task<bool> IsFolderAsync(Guid key)
        => (await GetMediaAsync(key))?.ContentType.Alias == FolderAlias;

    public async Task<FolderImages> GetFolderImagesAsync(Guid folderKey, int sampleSize)
    {
        List<Guid> images = [];
        foreach (Guid key in GetChildKeys(folderKey))
        {
            if (await IsImageAsync(key))
            {
                images.Add(key);
            }
        }

        return new FolderImages(images.Count, images.Take(sampleSize).ToList());
    }

    public Task<string?> GetLogoUrlAsync(LoginScreenSettings settings) => GetLogoUrlAsync(settings.LogoKey);

    public async Task<string?> GetMobileLogoUrlAsync(LoginScreenSettings settings)
        => await GetLogoUrlAsync(settings.MobileLogoKey) ?? await GetLogoUrlAsync(settings.LogoKey);

    public async Task<string?> GetBackgroundUrlAsync(LoginScreenSettings settings)
    {
        var url = settings.BackgroundMode switch
        {
            BackgroundMode.Single when settings.BackgroundImageKey is Guid key => await GetImageUrlAsync(key),
            BackgroundMode.Folder when settings.BackgroundFolderKey is Guid key => await GetRandomImageUrlAsync(key),
            _ => null,
        };

        return url is null ? null : Resize(url, width: 1920);
    }

    // The login screen shows the logo 55px high, so this stays sharp on high-density displays.
    private async Task<string?> GetLogoUrlAsync(Guid? logoKey)
        => logoKey is Guid key && await GetImageUrlAsync(key) is string url
            ? Resize(url, height: 220)
            : null;

    private async Task<string?> GetRandomImageUrlAsync(Guid folderKey)
    {
        // Shuffling and taking the first usable image avoids loading the whole folder on every visit.
        Guid[] keys = GetChildKeys(folderKey).ToArray();
        Random.Shared.Shuffle(keys);

        foreach (Guid key in keys)
        {
            if (await GetImageUrlAsync(key) is string url)
            {
                return url;
            }
        }

        return null;
    }

    private IEnumerable<Guid> GetChildKeys(Guid folderKey)
        => _navigation.TryGetChildrenKeys(folderKey, out IEnumerable<Guid> keys) ? keys : [];

    private async Task<string?> GetImageUrlAsync(Guid key)
    {
        if (await GetMediaAsync(key) is not IPublishedContent media)
        {
            return null;
        }

        using UmbracoContextReference _ = _umbracoContextFactory.EnsureUmbracoContext();
        var url = _urlProvider.GetMediaUrl(media);
        return IsResizable(url) || UnresizedExtensions.Contains(GetExtension(url)) ? url : null;
    }

    // Only media outside the recycle bin has a place in the navigation structure.
    private async Task<IPublishedContent?> GetMediaAsync(Guid key)
        => _navigation.TryGetParentKey(key, out Guid? _) ? await _mediaCache.GetByIdAsync(key) : null;

    private string Resize(string url, int? width = null, int? height = null)
        => IsResizable(url)
            ? _imageUrlGenerator.GetImageUrl(new ImageUrlGenerationOptions(url)
            {
                Width = width,
                Height = height,
                ImageCropMode = ImageCropMode.Max,
            }) ?? url
            : url;

    private bool IsResizable(string url)
        => _imageUrlGenerator.SupportedImageFileTypes.Contains(GetExtension(url), StringComparer.OrdinalIgnoreCase);

    private static string GetExtension(string url)
        => Path.GetExtension(url.Split('?')[0]).TrimStart('.').ToLowerInvariant();
}
