/**
 * Transforma item bruto de qualquer provedor em objeto padrão do canal
 */
function transformGenericChannel(rawCh, index, providerType = 'iptv') {
    const i18n = window.AquanetI18n;
    const tr = (key, vars) => (i18n ? i18n.t(key, vars) : key);
    const channelNum = index;
    const channelIdStr = String(channelNum).padStart(3, '0');
    const cleanName = cleanChannelName(rawCh.name || rawCh.title || tr('channel.numbered', { number: channelNum }));
    const shortCode = cleanName.toUpperCase().slice(0, 14);
    const categoryName = cleanChannelName(rawCh.category || rawCh.category_name || tr('common.general'));
    const categoryId = rawCh.categoryId || rawCh.category_id || `group:${categoryName}`;
    const channelKey = buildChannelKey(rawCh, index);

    const realPrograms = Array.isArray(rawCh.epgPrograms) ? rawCh.epgPrograms : [];
    let hasRealEpg = realPrograms.length > 0;
    let schedule = [];

    if (hasRealEpg) {
        schedule = realPrograms
            .filter(p => p && p.start && p.stop)
            .map(p => {
                const startMs = new Date(p.start).getTime();
                const stopMs = new Date(p.stop).getTime();
                const nowMs = Date.now();
                return {
                    time: formatTime12(p.start),
                    timeBadge: formatTimeBadge(p.start),
                    timeSlot: formatTimeSlot(p.start, p.stop),
                    title: cleanChannelName(p.title || tr('common.liveProgram')),
                    description: stripEmoji(p.description || ''),
                    category: p.category || categoryName,
                    rating: p.rating || tr('common.free'),
                    current: nowMs >= startMs && nowMs < stopMs,
                    start: new Date(p.start).toISOString(),
                    stop: new Date(p.stop).toISOString()
                };
            })
            .sort((a, b) => new Date(a.start) - new Date(b.start));
        hasRealEpg = schedule.length > 0;
    }

    if (!hasRealEpg) {
        const now = new Date();
        const baseH = now.getHours();
        const start1 = new Date(now);
        start1.setMinutes(0, 0, 0);
        const stop1 = new Date(start1);
        stop1.setHours(baseH + 1);

        const start2 = new Date(stop1);
        const stop2 = new Date(start2);
        stop2.setHours(baseH + 2);

        schedule = [
            {
                time: formatTime12(start1),
                timeBadge: formatTimeBadge(start1),
                timeSlot: formatTimeSlot(start1, stop1),
                title: tr('channel.liveBroadcast', { name: cleanName }),
                description: tr('channel.liveDesc', { name: cleanName, category: categoryName }),
                rating: tr('common.free'),
                current: true,
                start: start1.toISOString(),
                stop: stop1.toISOString()
            },
            {
                time: formatTime12(start2),
                timeBadge: formatTimeBadge(start2),
                timeSlot: formatTimeSlot(start2, stop2),
                title: tr('channel.nextAttraction', { name: cleanName }),
                description: tr('channel.nextDesc', { name: cleanName }),
                rating: tr('common.free'),
                current: false,
                start: start2.toISOString(),
                stop: stop2.toISOString()
            }
        ];
    }

    const currentLiveProg = schedule.find(p => p.current) || schedule[0];
    const progTitle = currentLiveProg ? currentLiveProg.title : tr('channel.liveNow', { name: cleanName });
    const progDesc = currentLiveProg ? currentLiveProg.description : tr('channel.satelliteDesc', { name: cleanName });
    const timeSlotStr = currentLiveProg ? currentLiveProg.timeSlot : formatTimeSlot(null, null);

    return {
        id: channelIdStr,
        number: channelNum,
        key: channelKey,
        slug: rawCh.stream_id ? String(rawCh.stream_id) : `ch-${channelNum}`,
        providerType,
        categoryId,
        category: categoryName,
        code: shortCode,
        name: cleanName,
        title: progTitle,
        timeSlot: timeSlotStr,
        language: tr('common.portuguese'),
        rating: tr('common.free'),
        description: progDesc,
        logo: rawCh.logo || rawCh.stream_icon || rawCh.tvgLogo || "",
        streamUrl: rawCh.streamUrl || rawCh.url || "",
        liveUrl: rawCh.streamUrl || rawCh.url || "",
        streamUrlTs: rawCh.streamUrlTs || "",
        type: "iptv",
        epg: {
            hasEpg: hasRealEpg
        },
        schedule: schedule
    };
}
