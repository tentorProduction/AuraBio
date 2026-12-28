// Profile settings, stored together as one JSON value per user.
import type { EffectConfig } from '@/lib/effect-config'

export type Settings = {
  displayName: string | null;
  location: string | null;
  timezone: string | null;
  occupation: string | null;
  bio: string | null;
  avatarUrl: string | null;
  avatarDecorationUrl: string | null;
  avatarDecorationHue: number | null;
  profileEffectUrl: string | null;
  profileEffectHue: number | null;
  avatarShape: ('square' | 'soft' | 'rounded' | 'circle') | null;
  bannerImageUrl: string | null;
  bannerBlend: boolean | null;
  bannerBackgroundShuffle: boolean | null;
  bannerBackgroundAutoplay: boolean | null;
  bannerBackgroundSound: boolean | null;
  profileBgColor: string | null;
  pageBgColor: string | null;
  backgroundEffect: string | null;
  backgroundEffectIntensity: number | null;
  backgroundEffectColor: string | null;
  backgroundEffectAboveContainer: boolean | null;
  effectConfig: EffectConfig | null;
  borderEffect: string | null;
  borderEffectColor: string | null;
  cardEffect: string | null;
  cardTransition: string | null;
  usernameEffect: string | null;
  usernameGlowEnabled: boolean | null;
  descriptionEffect: string | null;
  descriptionGlowEnabled: boolean | null;
  cursorTrail: string | null;
  cursorTrailColor: string | null;
  clickEffect: string | null;
  clickSound: string | null;
  badgeGlowEnabled: boolean | null;
  badgeGlowStrength: number | null;
  badgeSize: number | null;
  badgeMonochromeEnabled: boolean | null;
  badgeMonochromeColor: string | null;
  badgeContainerStyle: ('pill' | 'none' | 'separate') | null;
  badgeSpacing: number | null;
  badgeScrollStyle: ('none' | 'pingpong' | 'left' | 'right') | null;
  badgeScrollSpeed: number | null;
  badgeVisibleCount: number | null;
  badgeShimmerEnabled: boolean | null;
  entryTransition: string | null;
  enterScreenEnabled: boolean | null;
  enterScreenText: string | null;
  enterScreenFont: string | null;
  enterScreenFontSize: number | null;
  enterScreenFontWeight: number | null;
  enterScreenLetterSpacing: number | null;
  enterScreenColor: string | null;
  enterScreenOpacity: number | null;
  enterScreenBlur: number | null;
  enterScreenBlurColor: string | null;
  profileBgOpacity: number | null;
  profileBorderColor: string | null;
  profileBorderOpacity: number | null;
  profileBorderWidth: number | null;
  profileBorderRadius: number | null;
  profileCardBlur: number | null;
  profileBackgroundBlur: number | null;
  profileShadowColor: string | null;
  profileShadowOpacity: number | null;
  profileOpacity: number | null;
  usernameFont: string | null;
  usernameFontSize: number | null;
  usernameFontWeight: number | null;
  usernameLetterSpacing: number | null;
  usernameColor: string | null;
  usernameMarginBottom: number | null;
  bioFont: string | null;
  bioFontSize: number | null;
  bioFontWeight: number | null;
  bioLetterSpacing: number | null;
  bioColor: string | null;
  sectionTitleFont: string | null;
  sectionTitleFontSize: number | null;
  sectionTitleFontWeight: number | null;
  sectionTitleLetterSpacing: number | null;
  sectionDescFont: string | null;
  sectionDescFontSize: number | null;
  sectionDescFontWeight: number | null;
  sectionDescLetterSpacing: number | null;
  sectionTitleColor: string | null;
  sectionDescColor: string | null;
  musicPrimaryFont: string | null;
  musicPrimaryFontSize: number | null;
  musicPrimaryFontWeight: number | null;
  musicPrimaryLetterSpacing: number | null;
  musicSecondaryFont: string | null;
  musicSecondaryFontSize: number | null;
  musicSecondaryFontWeight: number | null;
  musicSecondaryLetterSpacing: number | null;
  musicLyricsFont: string | null;
  musicLyricsFontSize: number | null;
  musicLyricsFontWeight: number | null;
  musicLyricsLetterSpacing: number | null;
  musicPrimaryColor: string | null;
  musicSecondaryColor: string | null;
  musicLyricsColor: string | null;
  otherFont: string | null;
  otherFontSize: number | null;
  otherFontWeight: number | null;
  highlightFont: string | null;
  highlightFontSize: number | null;
  highlightFontWeight: number | null;
  highlightLetterSpacing: number | null;
  otherLetterSpacing: number | null;
  otherColor: string | null;
  widgetPrimaryTextColor: string | null;
  widgetSecondaryTextColor: string | null;
  widgetBorderColor: string | null;
  widgetBorderOpacity: number | null;
  widgetBorderWidth: number | null;
  widgetBorderRadius: number | null;
  widgetCardColor: string | null;
  widgetCardOpacity: number | null;
  widgetFont: string | null;
  widgetFontSize: number | null;
  widgetFontWeight: number | null;
  widgetLetterSpacing: number | null;
  widgetSecondaryFont: string | null;
  widgetSecondaryFontSize: number | null;
  widgetSecondaryFontWeight: number | null;
  widgetSecondaryLetterSpacing: number | null;
  profileStructure: string | null;
  aboutSectionEnabled: boolean | null;
  aboutSectionTitle: string | null;
  aboutSectionDescription: string | null;
  widgetsSectionEnabled: boolean | null;
  profilePreset: string | null;
  wrapInCard: boolean | null;
  contentWidth: number | null;
  contentAlignment: string | null;
  avatarPlacement: string | null;
  joinDatePlacement: string | null;
  locationPlacement: string | null;
  occupationPlacement: string | null;
  uidPlacement: string | null;
  viewsPlacement: string | null;
  feedbackPlacement: string | null;
  joinDateEnabled: boolean | null;
  joinDateFormat: string | null;
  viewsEnabled: boolean | null;
  viewsAnimationEnabled: boolean | null;
  viewsAnimationDuration: number | null;
  viewsAnimationStyle: ('none' | 'countup' | 'digitalroll' | 'slotroll' | 'speeding') | null;
  embedTitle: string | null;
  embedDescription: string | null;
  embedColor: string | null;
  embedBackgroundUrl: string | null;
  embedIconUrl: string | null;
  faviconUrl: string | null;
  cursorUrl: string | null;
  tabTitle: string | null;
  tabTitleAnimated: boolean | null;
  commentsEnabled: boolean | null;
  showCommentsPublicly: boolean | null;
  musicTracks: Array<{
    id: string;
    title: string;
    artist: string;
    artwork: string | null;
    album?: string | null;
    duration?: number | null;
    streamUrl?: string | null;
    lyrics?: Array<{ text: string; start: number; end: number }> | null;
  }> | null;
  musicPlayerStyle: string | null;
  musicPlayerArtBg: boolean | null;
  musicCardColor: string | null;
  musicCardOpacity: number | null;
  musicPlayerVolume: boolean | null;
  musicPlayerDefaultVolume: number | null;
  musicPlayerShuffle: boolean | null;
  allowNewComments: boolean | null;
  feedbackEnabled: boolean | null;
  showFeedbackPublicly: boolean | null;
  showUidTooltip: boolean | null;
  showLocationTooltip: boolean | null;
  showOccupationTooltip: boolean | null;
  showLikesTooltip: boolean | null;
  showDislikesTooltip: boolean | null;
  showJoinDateTooltip: boolean | null;
  showViewsTooltip: boolean | null;
  showLinksTooltip: boolean | null;
  showBadgesTooltip: boolean | null;
  iconsGlowEnabled: boolean | null;
  joinDateIconGlow: boolean | null;
  locationIconGlow: boolean | null;
  occupationIconGlow: boolean | null;
  uidIconGlow: boolean | null;
  viewsIconGlow: boolean | null;
  feedbackIconGlow: boolean | null;
  linksSectionEnabled: boolean | null;
  linksSectionTitle: string | null;
  linksSectionDescription: string | null;
  linksSectionPosition: ('above' | 'below') | null;
  profileSections: Array<{
    id: string;
    title: string;
    description?: string;
    bio?: string;
    categories: Array<'bio' | 'links' | 'widgets' | 'music'>;
  }> | null;
  linksFont: string | null;
  linksFontSize: number | null;
  linksFontWeight: number | null;
  linksLetterSpacing: number | null;
  linksAlignment: ('left' | 'center' | 'right') | null;
  linksSocialBackground: boolean | null;
  linksBorderRadius: number | null;
  linksIconSize: number | null;
  linksIconGap: number | null;
  linksIconColor: string | null;
  linksTextColor: string | null;
  linksButtonColor: string | null;
  widgets: Array<{
    id: string;
    platform: string;
    type: string;
    targetId: string;
    useLinked: boolean;
    enabled: boolean;
    imageShape?: 'circle' | 'rounded' | 'square';
    showActivity?: boolean;
    showActivityImage?: boolean;
    activityImageShape?: 'circle' | 'rounded' | 'square';
    showAvatarDecoration?: boolean;
    showGuildTag?: boolean;
    showBadges?: boolean;
    badgeOrder?: string[];
    hiddenBadges?: string[];
    showLastSeen?: boolean;
    fallbackText?: string;
    showMemberCount?: boolean;
    showOnlineCount?: boolean;
    showBanner?: boolean;
    placement?: 'inside' | 'outside';
    showFollowers?: boolean;
    showFollowing?: boolean;
    showPublicRepos?: boolean;
    showViewButton?: boolean;
    showBackgroundOverlay?: boolean;
    showContributionHeatmap?: boolean;
    showStars?: boolean;
    showForks?: boolean;
    showWatchers?: boolean;
    showOpenIssues?: boolean;
    showPrimaryLanguage?: boolean;
    showPinCount?: boolean;
    imageBackground?: boolean;
    genshinShowAr?: boolean;
    genshinShowWorldLevel?: boolean;
    genshinShowAchievements?: boolean;
    genshinShowRegion?: boolean;
    genshinShowBackground?: boolean;
    genshinShowBackgroundImage?: boolean;
    twitchShowLiveStatus?: boolean;
    twitchShowFollowers?: boolean;
    twitchShowPartnerBadge?: boolean;
    twitchShowBackground?: boolean;
    spotifyShowArtist?: boolean;
    spotifyShowAlbum?: boolean;
    spotifyShowTrackCount?: boolean;
    spotifyShowReleaseYear?: boolean;
    spotifyShowOwner?: boolean;
    spotifyShowMonthlyListeners?: boolean;
    spotifyShowFollowers?: boolean;
    spotifyShowBackground?: boolean;
    tiktokShowFollowers?: boolean;
    tiktokShowFollowing?: boolean;
    tiktokShowLikes?: boolean;
    tiktokShowVideos?: boolean;
    tiktokShowVerifiedBadge?: boolean;
    tiktokShowBackground?: boolean;
    instagramShowFollowers?: boolean;
    instagramShowFollowing?: boolean;
    instagramShowPosts?: boolean;
    instagramShowVerifiedBadge?: boolean;
    instagramShowBackground?: boolean;
    soundcloudShowFollowers?: boolean;
    soundcloudShowTracks?: boolean;
    soundcloudShowVerifiedBadge?: boolean;
    soundcloudShowBackground?: boolean;
    soundcloudShowPlays?: boolean;
    soundcloudShowLikes?: boolean;
    soundcloudShowDuration?: boolean;
    appleMusicShowArtist?: boolean;
    appleMusicShowAlbum?: boolean;
    appleMusicShowReleaseYear?: boolean;
    appleMusicShowTrackCount?: boolean;
    appleMusicShowGenre?: boolean;
    appleMusicShowBackground?: boolean;
    youtubeMode?: 'channel' | 'latest-video';
    youtubeImageSource?: 'channel-avatar' | 'video-thumbnail';
    youtubeShowSubscribers?: boolean;
    youtubeShowVideoCount?: boolean;
    youtubeShowTotalViews?: boolean;
    youtubeShowVideoViews?: boolean;
    youtubeShowVideoLikes?: boolean;
    youtubeShowUploadDate?: boolean;
    youtubeShowBackground?: boolean;
    youtubeShowBanner?: boolean;
    telegramShowBio?: boolean;
    telegramShowBackground?: boolean;
    robloxShowFollowers?: boolean;
    robloxShowFriends?: boolean;
    robloxShowVerifiedBadge?: boolean;
    robloxShowBackground?: boolean;
    weatherUnit?: 'celsius' | 'fahrenheit' | 'both';
    weatherShowCondition?: boolean;
    weatherShowFeelsLike?: boolean;
    weatherShowLocation?: boolean;
    weatherShowBackground?: boolean;
  }> | null;
  links: Array<{
    id: string;
    title: string;
    url: string;
    icon: string;
    variant: 'small' | 'big';
    color: string | null;
  }> | null;
};

// What a new row holds for each setting.
export const SETTING_DEFAULTS: Settings = {
  displayName: null,
  location: null,
  timezone: null,
  occupation: null,
  bio: null,
  avatarUrl: null,
  avatarDecorationUrl: null,
  avatarDecorationHue: 0,
  profileEffectUrl: null,
  profileEffectHue: 0,
  avatarShape: 'circle',
  bannerImageUrl: null,
  bannerBlend: false,
  bannerBackgroundShuffle: false,
  bannerBackgroundAutoplay: true,
  bannerBackgroundSound: false,
  profileBgColor: null,
  pageBgColor: null,
  backgroundEffect: null,
  backgroundEffectIntensity: 50,
  backgroundEffectColor: null,
  backgroundEffectAboveContainer: false,
  effectConfig: null,
  borderEffect: null,
  borderEffectColor: null,
  cardEffect: null,
  cardTransition: null,
  usernameEffect: null,
  usernameGlowEnabled: false,
  descriptionEffect: null,
  descriptionGlowEnabled: false,
  cursorTrail: null,
  cursorTrailColor: null,
  clickEffect: null,
  clickSound: null,
  badgeGlowEnabled: true,
  badgeGlowStrength: 50,
  badgeSize: 18,
  badgeMonochromeEnabled: false,
  badgeMonochromeColor: null,
  badgeContainerStyle: 'pill',
  badgeSpacing: 6,
  badgeScrollStyle: 'none',
  badgeScrollSpeed: 40,
  badgeVisibleCount: 5,
  badgeShimmerEnabled: false,
  entryTransition: null,
  enterScreenEnabled: false,
  enterScreenText: null,
  enterScreenFont: null,
  enterScreenFontSize: 14,
  enterScreenFontWeight: 500,
  enterScreenLetterSpacing: 2,
  enterScreenColor: null,
  enterScreenOpacity: 80,
  enterScreenBlur: 16,
  enterScreenBlurColor: null,
  profileBgOpacity: 10,
  profileBorderColor: null,
  profileBorderOpacity: 10,
  profileBorderWidth: 0,
  profileBorderRadius: 24,
  profileCardBlur: 0,
  profileBackgroundBlur: 0,
  profileShadowColor: null,
  profileShadowOpacity: 0,
  profileOpacity: 100,
  usernameFont: null,
  usernameFontSize: 24,
  usernameFontWeight: 700,
  usernameLetterSpacing: 0,
  usernameColor: null,
  usernameMarginBottom: 8,
  bioFont: null,
  bioFontSize: 15,
  bioFontWeight: 400,
  bioLetterSpacing: 0,
  bioColor: null,
  sectionTitleFont: null,
  sectionTitleFontSize: 15,
  sectionTitleFontWeight: 500,
  sectionTitleLetterSpacing: 0,
  sectionDescFont: null,
  sectionDescFontSize: 12.5,
  sectionDescFontWeight: 400,
  sectionDescLetterSpacing: 0,
  sectionTitleColor: null,
  sectionDescColor: null,
  musicPrimaryFont: null,
  musicPrimaryFontSize: 15,
  musicPrimaryFontWeight: 400,
  musicPrimaryLetterSpacing: 0,
  musicSecondaryFont: null,
  musicSecondaryFontSize: 12.5,
  musicSecondaryFontWeight: 400,
  musicSecondaryLetterSpacing: 0,
  musicLyricsFont: null,
  musicLyricsFontSize: 14,
  musicLyricsFontWeight: 400,
  musicLyricsLetterSpacing: 0,
  musicPrimaryColor: null,
  musicSecondaryColor: null,
  musicLyricsColor: null,
  otherFont: null,
  otherFontSize: 13,
  otherFontWeight: 400,
  highlightFont: null,
  highlightFontSize: 13,
  highlightFontWeight: 400,
  highlightLetterSpacing: 0,
  otherLetterSpacing: 0,
  otherColor: null,
  widgetPrimaryTextColor: null,
  widgetSecondaryTextColor: null,
  widgetBorderColor: null,
  widgetBorderOpacity: 10,
  widgetBorderWidth: 1,
  widgetBorderRadius: 24,
  widgetCardColor: null,
  widgetCardOpacity: 80,
  widgetFont: null,
  widgetFontSize: 12.5,
  widgetFontWeight: 400,
  widgetLetterSpacing: 0,
  widgetSecondaryFont: null,
  widgetSecondaryFontSize: 12.5,
  widgetSecondaryFontWeight: 400,
  widgetSecondaryLetterSpacing: 0,
  profileStructure: null,
  aboutSectionEnabled: true,
  aboutSectionTitle: null,
  aboutSectionDescription: null,
  widgetsSectionEnabled: true,
  profilePreset: null,
  wrapInCard: true,
  contentWidth: 700,
  contentAlignment: null,
  avatarPlacement: null,
  joinDatePlacement: null,
  locationPlacement: null,
  occupationPlacement: null,
  uidPlacement: null,
  viewsPlacement: null,
  feedbackPlacement: null,
  joinDateEnabled: false,
  joinDateFormat: null,
  viewsEnabled: true,
  viewsAnimationEnabled: false,
  viewsAnimationDuration: 1000,
  viewsAnimationStyle: 'countup',
  embedTitle: null,
  embedDescription: null,
  embedColor: null,
  embedBackgroundUrl: null,
  embedIconUrl: null,
  faviconUrl: null,
  cursorUrl: null,
  tabTitle: null,
  tabTitleAnimated: false,
  commentsEnabled: false,
  showCommentsPublicly: false,
  musicTracks: null,
  musicPlayerStyle: null,
  musicPlayerArtBg: false,
  musicCardColor: null,
  musicCardOpacity: 100,
  musicPlayerVolume: true,
  musicPlayerDefaultVolume: 100,
  musicPlayerShuffle: false,
  allowNewComments: false,
  feedbackEnabled: true,
  showFeedbackPublicly: true,
  showUidTooltip: false,
  showLocationTooltip: false,
  showOccupationTooltip: false,
  showLikesTooltip: false,
  showDislikesTooltip: false,
  showJoinDateTooltip: false,
  showViewsTooltip: false,
  showLinksTooltip: false,
  showBadgesTooltip: false,
  iconsGlowEnabled: false,
  joinDateIconGlow: false,
  locationIconGlow: false,
  occupationIconGlow: false,
  uidIconGlow: false,
  viewsIconGlow: false,
  feedbackIconGlow: false,
  linksSectionEnabled: true,
  linksSectionTitle: null,
  linksSectionDescription: null,
  linksSectionPosition: 'below',
  profileSections: null,
  linksFont: null,
  linksFontSize: 13.5,
  linksFontWeight: 400,
  linksLetterSpacing: 0,
  linksAlignment: 'center',
  linksSocialBackground: true,
  linksBorderRadius: 16,
  linksIconSize: 17,
  linksIconGap: 10,
  linksIconColor: null,
  linksTextColor: null,
  linksButtonColor: null,
  widgets: [],
  links: [],
};
