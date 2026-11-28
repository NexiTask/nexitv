import { useMemo, useState } from 'react';
import { SearchX } from 'lucide-react';
import {
  RiCalendarScheduleFill,
  RiCalendarScheduleLine,
  RiClosedCaptioningFill,
  RiClosedCaptioningLine,
  RiContrastFill,
  RiContrastLine,
  RiHardDrive2Fill,
  RiHardDrive2Line,
  RiImportFill,
  RiImportLine,
  RiKeyboardFill,
  RiKeyboardLine,
  RiLayoutRowFill,
  RiLayoutRowLine,
  RiMovie2Fill,
  RiMovie2Line,
  RiNotification3Fill,
  RiNotification3Line,
  RiPaletteFill,
  RiPaletteLine,
  RiPlayCircleFill,
  RiPlayCircleLine,
  RiQuestionFill,
  RiQuestionLine,
  RiServerFill,
  RiServerLine,
  RiSettings3Fill,
  RiSettings3Line,
  RiTerminalBoxFill,
  RiTerminalBoxLine,
} from '@/shared/ui/icons';
import { useSettingsStore } from '../store/useSettingsStore';
import {
  searchSettingsSections,
  SETTINGS_NAV_GROUPS,
  SETTINGS_SECTIONS,
  type SettingsNavItem,
  type SettingsSectionId,
} from '../lib/settingsNavigation';
import { SettingsToggle } from './SettingsControls';
import {
  WorkspaceSidebar,
  WorkspaceSidebarNavItem,
  WorkspaceSidebarSearch,
} from '@/shared/ui/WorkspaceSidebar';
import { StateIcon, type StateIconPair } from '@/shared/ui/StateIcon';
import { Select } from '@/shared/ui/Select';
import styles from './SettingsNavigation.module.css';
import { useI18n } from '@/shared/i18n/i18n';
import { useMediaQuery } from '@/modules/catalog/public/hooks/useMediaQuery';

const COMPACT_SETTINGS_QUERY = '(max-width: 800px)';

const SECTION_ICONS: Record<SettingsSectionId, StateIconPair> = {
  sources: { line: RiServerLine, fill: RiServerFill },
  'library-metadata': { line: RiMovie2Line, fill: RiMovie2Fill },
  'coming-up': { line: RiCalendarScheduleLine, fill: RiCalendarScheduleFill },
  general: { line: RiSettings3Line, fill: RiSettings3Fill },
  appearance: { line: RiPaletteLine, fill: RiPaletteFill },
  notifications: { line: RiNotification3Line, fill: RiNotification3Fill },
  storage: { line: RiHardDrive2Line, fill: RiHardDrive2Fill },
  config: { line: RiImportLine, fill: RiImportFill },
  shortcuts: { line: RiKeyboardLine, fill: RiKeyboardFill },
  home: { line: RiLayoutRowLine, fill: RiLayoutRowFill },
  playback: { line: RiPlayCircleLine, fill: RiPlayCircleFill },
  'subtitles-audio': { line: RiClosedCaptioningLine, fill: RiClosedCaptioningFill },
  picture: { line: RiContrastLine, fill: RiContrastFill },
  developer: { line: RiTerminalBoxLine, fill: RiTerminalBoxFill },
  about: { line: RiQuestionLine, fill: RiQuestionFill },
};

export interface SettingsSelectOptions {
  /** Show the section's Advanced-only options for this visit. */
  revealAdvanced?: boolean;
}

interface SettingsNavigationProps {
  activeSection: SettingsSectionId;
  onSelect: (section: SettingsSectionId, options?: SettingsSelectOptions) => void;
  /** Advanced settings is on. Undefined outside the Settings page: show all. */
  showAdvanced?: boolean | undefined;
  onShowAdvancedChange?: ((show: boolean) => void) | undefined;
}

interface VisibleNavGroup {
  id: string;
  label: string;
  items: readonly { item: SettingsNavItem; advanced: boolean }[];
}

export function SettingsNavigation({
  activeSection,
  onSelect,
  showAdvanced = true,
  onShowAdvancedChange,
}: SettingsNavigationProps) {
  const { t } = useI18n();
  const isCompact = useMediaQuery(COMPACT_SETTINGS_QUERY);
  const [searchQuery, setSearchQuery] = useState('');
  const sidebarWidth = useSettingsStore((state) => state.sidebarWidth);
  const updateSetting = useSettingsStore((state) => state.updateSetting);
  const matches = useMemo(() => searchSettingsSections(searchQuery, t), [searchQuery, t]);
  const hasSearch = searchQuery.trim().length > 0;

  // A section reached through search or a link stays listed while it is open.
  const isListed = (item: SettingsNavItem) =>
    showAdvanced || item.tier === 'essential' || item.id === activeSection;

  const visibleGroups: VisibleNavGroup[] = hasSearch
    ? [
        {
          id: 'search-results',
          label: 'Search Results',
          items: matches
            .filter((match) => showAdvanced || !match.advanced)
            .map((match) => ({ item: match.item, advanced: false })),
        },
        {
          id: 'advanced-results',
          label: 'In Advanced settings',
          items: showAdvanced ? [] : matches.filter((match) => match.advanced),
        },
      ]
    : SETTINGS_NAV_GROUPS.map((group) => ({
        id: group.id,
        label: group.label,
        items: group.items.filter(isListed).map((item) => ({ item, advanced: false })),
      }));

  const handleSelect = (section: SettingsSectionId, advanced: boolean) => {
    onSelect(section, advanced ? { revealAdvanced: true } : undefined);
    if (hasSearch) setSearchQuery('');
  };

  const advancedToggle = onShowAdvancedChange && (
    <div className={styles.advancedToggle}>
      <span className={styles.advancedToggleCopy}>
        <span className={styles.advancedToggleLabel}>{t('Advanced settings')}</span>
        <span className={styles.advancedToggleHint}>
          {t(showAdvanced ? 'Showing every option' : 'Showing everyday options')}
        </span>
      </span>
      <SettingsToggle
        label="Advanced settings"
        checked={showAdvanced}
        onChange={onShowAdvancedChange}
      />
    </div>
  );

  if (isCompact) {
    const activeItem =
      SETTINGS_SECTIONS.find((item) => item.id === activeSection) ?? SETTINGS_SECTIONS[0]!;

    return (
      <nav className={styles.compactNavigation} aria-label={t('Settings navigation')}>
        <div className={styles.compactCopy}>
          <span className={styles.compactEyebrow}>{t('Settings')}</span>
          <span className={styles.compactDescription}>{t(activeItem.description)}</span>
        </div>
        <div className={styles.compactSelect}>
          <span className={styles.compactSelectLabel}>{t('Settings section')}</span>
          <Select
            value={activeSection}
            options={SETTINGS_SECTIONS.filter(isListed).map((item) => ({
              value: item.id,
              label: item.label,
            }))}
            onChange={(section) => onSelect(section)}
            width="100%"
            variant="settings"
            ariaLabel="Settings section"
          />
          {advancedToggle}
        </div>
      </nav>
    );
  }

  return (
    <WorkspaceSidebar
      width={sidebarWidth}
      onWidthChange={(width) => updateSetting('sidebarWidth', width)}
      ariaLabel="Settings navigation"
      footerContent={advancedToggle}
      headerContent={
        <WorkspaceSidebarSearch
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search settings..."
          ariaLabel="Search settings"
        />
      }
    >
      <nav className={styles.navigation} aria-label={t('Settings sections')}>
        {visibleGroups.map((group) => {
          if (group.items.length === 0) return null;

          return (
            <section
              key={group.id}
              className={styles.group}
              aria-labelledby={`settings-group-${group.id}`}
            >
              <h3 id={`settings-group-${group.id}`} className={styles.groupLabel}>
                {t(group.label)}
              </h3>
              <div className={styles.groupItems}>
                {group.items.map(({ item, advanced }) => {
                  const icons = SECTION_ICONS[item.id];
                  const isActive = activeSection === item.id;
                  return (
                    <WorkspaceSidebarNavItem
                      key={item.id}
                      label={item.label}
                      icon={<StateIcon icons={icons} active={isActive} size={16} />}
                      active={isActive}
                      onClick={() => handleSelect(item.id, advanced)}
                    />
                  );
                })}
              </div>
            </section>
          );
        })}

        {hasSearch && matches.length === 0 && (
          <div className={styles.emptyState} role="status">
            <SearchX size={20} aria-hidden="true" />
            <strong>{t('No settings found')}</strong>
            <span>{t('Try a feature name or preference.')}</span>
          </div>
        )}
      </nav>
    </WorkspaceSidebar>
  );
}
