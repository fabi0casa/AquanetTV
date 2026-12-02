/**
 * Aquanet TV - Exports públicos dos módulos IPTV.
 */
const CHANNELS_DATA = [
    CHANNEL_000_STATIC
];

window.CHANNEL_000_STATIC = CHANNEL_000_STATIC;
window.CHANNELS_DATA = CHANNELS_DATA;
window.TVFeedGenerator = TVFeedGenerator;
window.transformGenericChannel = transformGenericChannel;
window.formatTime12 = formatTime12;
window.formatTimeBadge = formatTimeBadge;
window.formatTimeSlot = formatTimeSlot;
window.XtreamCodesClient = XtreamCodesClient;
window.EzhomeTechClient = EzhomeTechClient;
window.FastoCloudClient = FastoCloudClient;
window.parseM3U = parseM3U;
window.parseXMLTV = parseXMLTV;
window.GenericIPTVManager = GenericIPTVManager;
window.AquanetHttp = AquanetHttp;
window.stripEmoji = stripEmoji;
window.buildChannelKey = buildChannelKey;
window.compareChannelGroupNames = compareChannelGroupNames;
