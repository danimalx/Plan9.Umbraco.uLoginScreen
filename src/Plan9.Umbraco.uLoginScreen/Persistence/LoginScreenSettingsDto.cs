using NPoco;
using Umbraco.Cms.Infrastructure.Persistence.DatabaseAnnotations;

namespace Plan9.ULoginScreen.Persistence;

[TableName(TableName)]
[PrimaryKey("id", AutoIncrement = false)]
[ExplicitColumns]
internal class LoginScreenSettingsDto
{
    public const string TableName = "uLoginScreenSettings";

    public const string MobileLogoKeyColumn = "mobileLogoKey";

    /// <summary>The table only ever holds this one row.</summary>
    public const int SingletonId = 1;

    [Column("id")]
    [PrimaryKeyColumn(AutoIncrement = false)]
    public int Id { get; set; } = SingletonId;

    [Column("logoKey")]
    [NullSetting(NullSetting = NullSettings.Null)]
    public Guid? LogoKey { get; set; }

    [Column(MobileLogoKeyColumn)]
    [NullSetting(NullSetting = NullSettings.Null)]
    public Guid? MobileLogoKey { get; set; }

    [Column("backgroundMode")]
    [Length(20)]
    public string BackgroundMode { get; set; } = string.Empty;

    [Column("backgroundImageKey")]
    [NullSetting(NullSetting = NullSettings.Null)]
    public Guid? BackgroundImageKey { get; set; }

    [Column("backgroundFolderKey")]
    [NullSetting(NullSetting = NullSettings.Null)]
    public Guid? BackgroundFolderKey { get; set; }

    [Column("captions")]
    [SpecialDbType(SpecialDbTypes.NVARCHARMAX)]
    public string Captions { get; set; } = string.Empty;
}
