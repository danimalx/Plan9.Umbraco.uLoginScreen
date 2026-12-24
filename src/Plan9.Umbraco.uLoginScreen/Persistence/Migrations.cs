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
        => To<CreateSettingsTable>(new Guid("6E1B0D5C-6C0A-4E43-9C5E-0B7F2D0A7C11"))
            .To<AddMobileLogo>(new Guid("B4C7A7E2-3D57-4C0B-8E0F-52A6F1D9C3E8"));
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

/// <summary>Upgrades a table made by version 1.0.0. New installs already have the column.</summary>
public class AddMobileLogo : AsyncMigrationBase
{
    public AddMobileLogo(IMigrationContext context)
        : base(context)
    {
    }

    protected override Task MigrateAsync()
    {
        if (ColumnExists(LoginScreenSettingsDto.TableName, LoginScreenSettingsDto.MobileLogoKeyColumn) is false)
        {
            // Not Alter.Table, which doesn't support SQLite.
            AddColumn<LoginScreenSettingsDto>(LoginScreenSettingsDto.TableName, LoginScreenSettingsDto.MobileLogoKeyColumn);
        }

        return Task.CompletedTask;
    }
}
