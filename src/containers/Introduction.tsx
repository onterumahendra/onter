/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, no-unused-vars, react/set-state-in-effect, react/purity, no-floating-promises */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Stack,
  Button,
  Card,
  Group,
  FileButton,
  Alert,
  Modal,
  SimpleGrid,
  Box,
} from '@mantine/core';
import {
  IconFileDownload,
  IconFileUpload,
  IconEdit,
  IconShieldLock,
  IconAlertTriangle,
  IconClockHour4,
} from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../store/appStore';
import { useExcelOperations } from '../hooks/useExcelOperations';
import { publicAsset } from '../utils/paths';
import { brand } from '../branding';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { CountryPicker } from '../components/CountryPicker';

export function Introduction() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');
  const [savedDataCountry, setSavedDataCountry] = useState<string | null>(null);
  const [checkedCountry, setCheckedCountry] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<'manual' | 'import' | 'download' | null>(null);
  const [now, setNow] = useState<number>(0);

  const {
    selectedCountry,
    setCountry,
    setImportMode,
    updateFormData,
    loadFromIndexedDB,
    clearData,
    lastSaveTime,
  } = useAppStore();
  const hasSavedData = savedDataCountry === selectedCountry;
  const isCheckingSavedData = checkedCountry !== selectedCountry;
  
  const { isGenerating, isImporting, generateTemplate, importData } = useExcelOperations();
  
  useEffect(() => {
    let isCurrent = true;
    const checkSavedData = async () => {
      setCheckedCountry(null);
      try {
        const hasData = await loadFromIndexedDB(selectedCountry);
        if (isCurrent) setSavedDataCountry(hasData ? selectedCountry : null);
      } catch (error) {
        if (isCurrent) {
          setSavedDataCountry(null);
          setError(error instanceof Error ? error.message : t('introduction.errors.loadFailed'));
        }
      } finally {
        if (isCurrent) setCheckedCountry(selectedCountry);
      }
    };
    void checkSavedData();
    return () => {
      isCurrent = false;
    };
  }, [loadFromIndexedDB, selectedCountry, t]);

  useEffect(() => {
    setNow(Date.now());

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  const formatTimeAgo = (timestamp: number | null) => {
    if (!timestamp) return '';
    const seconds = Math.floor((now - timestamp) / 1000);
    const formatUnit = (value: number, unit: Intl.NumberFormatOptions['unit']) =>
      new Intl.NumberFormat(i18n.language, { style: 'unit', unit, unitDisplay: 'short' }).format(value);
    if (seconds < 60) return formatUnit(seconds, 'second');
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return formatUnit(minutes, 'minute');
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return formatUnit(hours, 'hour');
    const days = Math.floor(hours / 24);
    return formatUnit(days, 'day');
  };
  
  const handleConfirmClear = async () => {
    setError('');
    try {
      await clearData();
    } catch (error) {
      setError(error instanceof Error ? error.message : t('introduction.errors.clearFailed'));
      setShowConfirmModal(false);
      setPendingAction(null);
      return;
    }

    setShowConfirmModal(false);
    setSavedDataCountry(null);
    
    if (pendingAction === 'manual') {
      executeManualEntry();
    } else if (pendingAction === 'download') {
      executeDownloadTemplate();
    } else if (pendingAction === 'import') {
      executeImport();
    }
    setPendingAction(null);
  };
  
  const handleCancelClear = () => {
    setShowConfirmModal(false);
    setPendingAction(null);
    setFile(null);
  };
  
  const executeDownloadTemplate = async () => {
    try {
      setError('');
      await generateTemplate();
    } catch {
      setError(t('introduction.errors.templateFailed'));
    }
  };
  
  const executeImport = async () => {
    if (!file) {
      setError(t('introduction.errors.selectFile'));
      return;
    }
    
    try {
      setError('');
      const data = await importData(file);
      setImportMode(true);
      
      Object.entries(data).forEach(([section, sectionData]) => {
        updateFormData(section, sectionData);
      });
      
      navigate('/form');
    } catch (error) {
      setError(error instanceof Error ? error.message : t('introduction.errors.importFailed'));
    }
  };
  
  const executeManualEntry = () => {
    setImportMode(false);
    navigate('/form');
  };
  const handleImport = async () => {
    if (hasSavedData) {
      setPendingAction('import');
      setShowConfirmModal(true);
    } else {
      executeImport();
    }
  };
  
  const handleManualEntry = () => {
    if (hasSavedData) {
      setPendingAction('manual');
      setShowConfirmModal(true);
    } else {
      executeManualEntry();
    }
  };

  const handleResumeSession = async () => {
    const hasData = await loadFromIndexedDB(selectedCountry);
    setSavedDataCountry(hasData ? selectedCountry : null);
    if (hasData) navigate('/form');
  };

  const countryFlagSrc = publicAsset(`flags/${selectedCountry.toLowerCase()}.svg`);
  
  return (
    <>
      <Container size="md" py={{ base: 'md', sm: 'xl' }}>
        <Stack gap="md">
          <div className="introduction-brand">
            <div className="introduction-brand-header">
              <Group gap={4} className="introduction-header-controls" wrap="nowrap">
                <LanguageSwitcher compact />
                <ThemeSwitcher />
              </Group>
              <Title
                order={1}
                c="slate.8"
                className="introduction-brand-title"
              >
                <Group gap="sm" align="center">
                  <img
                    src={publicAsset(brand.logoAsset)}
                    alt={brand.name}
                    loading="lazy"
                    className="brand-logo"
                  />
                  <Box className="brand-separator" />
                  <img
                    src={countryFlagSrc}
                    alt={selectedCountry}
                    loading="lazy"
                    className="brand-country-flag"
                  />
                </Group>
              </Title>
            </div>
            <Stack gap="xs" align="center">
              <Text c="slate.6" size="lg">
                {brand.tagline}
              </Text>
              {brand.sourceUrl && (
                <a
                  href={brand.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-link"
                >
                  {t('app.viewSource')}
                </a>
              )}
            </Stack>
          </div>
          <CountryPicker
            selectedCountry={selectedCountry}
            onSelectCountry={setCountry}
          />
          <Card
            component="section"
            aria-labelledby="introduction-start-heading"
            withBorder
            padding="md"
            bg="slate.0"
          >
            <Title id="introduction-start-heading" order={3} mb="md" c="slate.8">
              {t('introduction.start.title')}
            </Title>
            
            <Stack gap="md">
              {hasSavedData && (
                <Box
                  p="sm"
                  bg="blue.0"
                  style={{ borderRadius: 'var(--mantine-radius-md)' }}
                >
                  <Group gap="xs" align="flex-start" mb="sm">
                    <IconClockHour4 size={20} color="var(--mantine-color-blue-6)" />
                    <div>
                      <Text fw={600} c="blue.8">
                        {t('introduction.start.resumeSession')}
                      </Text>
                      <Text size="sm" c="blue.7">
                        {t('introduction.start.resumeDescription')}
                      </Text>
                      {lastSaveTime && (
                        <Text size="xs" c="blue.6" mt={4}>
                          {t('introduction.start.lastSaved', { time: formatTimeAgo(lastSaveTime) })}
                        </Text>
                      )}
                    </div>
                  </Group>
                  <Button
                    fullWidth
                    onClick={handleResumeSession}
                    color="blue"
                    variant="light"
                  >
                    {t('introduction.start.resumeSession')}
                  </Button>
                </Box>
              )}

              <Button
                fullWidth
                size="lg"
                leftSection={<IconEdit size={20} />}
                onClick={handleManualEntry}
                variant="filled"
                color="blue"
                disabled={isGenerating || isImporting || isCheckingSavedData}
                loading={isCheckingSavedData}
              >
                {t('introduction.start.manualEntry')}
              </Button>
              
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                <Button
                  fullWidth
                  variant="light"
                  leftSection={<IconFileDownload size={18} />}
                  onClick={executeDownloadTemplate}
                  disabled={isGenerating || isImporting}
                  loading={isGenerating}
                >
                  {t('introduction.start.downloadTemplate')}
                </Button>
                
                <FileButton 
                  onChange={setFile} 
                  accept=".xlsx,.xls"
                  disabled={isGenerating || isImporting || isCheckingSavedData}
                >
                  {(props) => (
                    <Button
                      {...props}
                      fullWidth
                      variant="outline"
                      leftSection={<IconFileUpload size={18} />}
                    >
                      {file ? t('introduction.start.fileSelected') : t('introduction.start.importExcel')}
                    </Button>
                  )}
                </FileButton>
              </SimpleGrid>
              
              {file && (
                <Alert color="teal" variant="light">
                  <Text size="sm" fw={500}>
                    {t('introduction.start.selectedFile', { filename: file.name })}
                  </Text>
                  <Text size="xs" c="slate.6">
                    {t('introduction.start.fileSize', {
                      size: new Intl.NumberFormat(i18n.language, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }).format(file.size / 1024),
                    })}
                  </Text>
                </Alert>
              )}
              
              {file && (
                <Button
                  fullWidth
                  onClick={handleImport}
                  color="teal"
                  size="lg"
                  loading={isImporting || isCheckingSavedData}
                  disabled={isCheckingSavedData}
                >
                  {t('introduction.start.importContinue')}
                </Button>
              )}
            </Stack>
          </Card>
          
          {error && (
            <Alert 
              color="red" 
              onClose={() => setError('')}
              withCloseButton
              icon={<IconAlertTriangle size={18} />}
            >
              {error}
            </Alert>
          )}
          <Group gap="xs" align="flex-start" wrap="nowrap" c="slate.6">
            <IconShieldLock size={22} aria-hidden="true" style={{ flexShrink: 0 }} />
            <Text size="xs" style={{ flex: 1, minWidth: 0 }}>
              {t('introduction.howItWorks.description')}
            </Text>
          </Group>
        </Stack>
      </Container>
      
      <Modal
        opened={showConfirmModal}
        onClose={handleCancelClear}
        title={t('introduction.start.confirmClear.title')}
        centered
        size="md"
      >
        <Stack gap="md">
          <Alert color="orange" icon={<IconAlertTriangle size={18} />}>
            {t('introduction.start.confirmClear.message')}
          </Alert>
          
          <Group justify="flex-end" gap="sm">
            <Button
              variant="default"
              onClick={handleCancelClear}
            >
              {t('introduction.start.confirmClear.cancel')}
            </Button>
            <Button
              color="red"
              onClick={handleConfirmClear}
              loading={isGenerating || isImporting}
            >
              {t('introduction.start.confirmClear.confirm')}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
