using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Plan9.ULoginScreen.Services;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Infrastructure.Manifest;
using Umbraco.Cms.Web.Common.ApplicationBuilder;

namespace Plan9.ULoginScreen;

public class LoginScreenComposer : IComposer
{
    public void Compose(IUmbracoBuilder builder)
    {
        builder.Services.AddSingleton<ILoginScreenSettingsService, LoginScreenSettingsService>();
        builder.Services.AddScoped<ILoginScreenMediaService, LoginScreenMediaService>();
        builder.Services.AddSingleton<IPackageManifestReader, LoginScreenManifestReader>();

        builder.Services.Configure<UmbracoPipelineOptions>(options =>
            options.AddFilter(new UmbracoPipelineFilter(
                Constants.PackageName,
                preRouting: app => app.UseMiddleware<LoginScreenGraphicsMiddleware>())));
    }
}
