using Umbraco.Cms.Core.Packaging;
using Umbraco.Cms.Infrastructure.Migrations;

namespace Plan9.ULoginScreen.Persistence;

/// <summary>Creates the settings table the first time the site starts with the package installed.</summary>
public class LoginScreenMigrationPlan : PackageMigrationPlan
{
    public LoginScreenMigrationPlan()
        : base(Constants.PackageId, Constants.PackageName, Constants.PackageName)
    {
    }

    protected override void DefinePlan()
        => To<CreateSettingsTable>(new Guid("6E1B0D5C-6C0A-4E43-9C5E-0B7F2D0A7C11"));
}

public class CreateSettingsTable : AsyncMigrationBase
{
    public CreateSettingsTable(IMigrationContext context)
        : base(context)
    {
    }

    protected override Task MigrateAsync()
    {
        if (TableExists(LoginScreenSettingsDto.TableName) is false)
        {
            Create.Table<LoginScreenSettingsDto>().Do();
        }

        return Task.CompletedTask;
    }
}
