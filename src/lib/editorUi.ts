export interface EditorUiStrings {
  // Toolbar & general actions
  editMode: string;
  visitorPreview: string;
  preview: string;
  resumeEditing: string;
  saving: string;
  profile: string;
  addProject: string;
  cvSection: string;
  themes: string;
  languages: string;
  shareCard: string;
  backupAndAccess: string;
  signOut: string;
  uiLanguage: string;
  uiLangFollowSite: string;
  admin: string;
  edit: string;
  cancel: string;
  close: string;
  save: string;
  write: string;
  previewTab: string;
  addSection: string;
  dragToReorder: string;
  clearFiltersToReorder: string;
  hiddenDraft: string;
  excludedFromExport: string;
  webOn: string;
  webOff: string;
  exportOn: string;
  exportOff: string;

  // Profile Editor
  editProfileTitle: string;
  editProfileSubtitle: string;
  saveProfile: string;
  avatarLabel: string;
  nameLabel: string;
  locationLabel: string;
  taglineLabel: string;
  rolesLabel: string;
  availabilityBadge: string;
  showBadge: string;
  bioMarkdown: string;
  emailLabel: string;
  websiteLabel: string;
  socialLinksHeading: string;
  socialLinksHint: string;
  addSocialLink: string;
  searchPlatformPlaceholder: string;
  projectCategoriesLabel: string;
  uploadImage: string;
  replaceImage: string;
  remove: string;

  // Project Editor
  addProjectTitle: string;
  editProjectPrefix: string;
  projectEditorSubtitle: string;
  createProject: string;
  saveProject: string;
  projectTitleLabel: string;
  yearLabel: string;
  categoryLabel: string;
  yourRoleLabel: string;
  toolsTagsLabel: string;
  shortSummaryLabel: string;
  fullDescriptionLabel: string;
  coverImageLabel: string;
  galleryImagesLabel: string;
  addGalleryImages: string;
  externalLinksLabel: string;
  addLink: string;
  featuredStar: string;
  includeInExport: string;

  // CV Section Editor
  addCvSectionTitle: string;
  editSectionPrefix: string;
  cvEditorSubtitle: string;
  createSection: string;
  saveSection: string;
  sectionTitleLabel: string;
  layoutTypeLabel: string;
  showOnWebLabel: string;
  includeInExportLabel: string;
  skillGroupsLabel: string;
  addGroup: string;
  entriesLabel: string;
  addEntry: string;

  // Settings / Theme / Translations Drawers
  settingsTitle: string;
  settingsSubtitle: string;
  hiddenAdminAccess: string;
  siteConfig: string;
  browserTabTitle: string;
  defaultThemeLabel: string;
  originalLangLabel: string;
  defaultVisitorLangLabel: string;
  editorUiLangLabel: string;
  editorUiLangHint: string;
  saveSettings: string;
  jsonBackupHeading: string;
  exportJsonBackup: string;
  importJsonBackup: string;
  storageHeading: string;
  themeStudioTitle: string;
  customizeColorsTitle: string;
  saveSiteTheme: string;
  saveAndSetDefault: string;
  applyCustomTheme: string;
  translationsTitle: string;
  translationsSubtitle: string;
  autoTranslateEmpty: string;
  retranslateAll: string;
  saveTranslation: string;
  allLanguages: string;
  createTrack: string;
  uploadJson: string;
  shareMetaTitle: string;
  shareMetaSubtitle: string;
  saveShareMeta: string;

  // Export & Theme Menus
  pdfVectorHeading: string;
  fullPortfolioPdf: string;
  compactCvPdf: string;
  wordDocHeading: string;
  fullPortfolioDocx: string;
  compactCvDocx: string;
  builtInPresets: string;
  customThemes: string;
  openThemeStudio: string;
  customizeColorsMenu: string;
  manageTranslations: string;
  adminAccessTitle: string;
  adminPasswordLabel: string;
  unlockEditor: string;
}

export const EDITOR_UI_LANG_OPTIONS: { code: string; label: string }[] = [
  { code: 'follow', label: 'Auto (Site Language)' },
  { code: 'en', label: 'English (EN)' },
  { code: 'es', label: 'Español (ES)' },
  { code: 'fr', label: 'Français (FR)' },
  { code: 'de', label: 'Deutsch (DE)' },
  { code: 'pt', label: 'Português (PT)' },
  { code: 'it', label: 'Italiano (IT)' },
  { code: 'nl', label: 'Nederlands (NL)' },
  { code: 'ja', label: '日本語 (JA)' },
  { code: 'zh-CN', label: '中文 (ZH)' },
  { code: 'ko', label: '한국어 (KO)' },
  { code: 'ar', label: 'العربية (AR)' },
];

const EN: EditorUiStrings = {
  editMode: 'Edit Mode',
  visitorPreview: 'Visitor Preview',
  preview: 'Preview',
  resumeEditing: 'Resume Editing',
  saving: 'Saving…',
  profile: 'Profile',
  addProject: 'Add Project',
  cvSection: 'CV Section',
  themes: 'Themes',
  languages: 'Languages',
  shareCard: 'Share Preview',
  backupAndAccess: 'Backup & Access',
  signOut: 'Sign Out',
  uiLanguage: 'UI',
  uiLangFollowSite: 'Auto (Site Language)',
  admin: 'Admin',
  edit: 'Edit',
  cancel: 'Cancel',
  close: 'Close',
  save: 'Save',
  write: 'Write',
  previewTab: 'Preview',
  addSection: 'Add Section',
  dragToReorder: 'Drag handle to reorder',
  clearFiltersToReorder: 'Clear filters to drag-reorder',
  hiddenDraft: 'Hidden Draft',
  excludedFromExport: 'Excluded from Export',
  webOn: 'Web: ON',
  webOff: 'Web: OFF',
  exportOn: 'Export: ON',
  exportOff: 'Export: OFF',

  editProfileTitle: 'Edit Profile & Categories',
  editProfileSubtitle: 'Header identity, Markdown bio, social icons & project categories',
  saveProfile: 'Save Profile',
  avatarLabel: 'Avatar',
  nameLabel: 'Name *',
  locationLabel: 'Location',
  taglineLabel: 'Tagline',
  rolesLabel: 'Roles (comma-separated)',
  availabilityBadge: 'Availability Badge',
  showBadge: 'Show badge',
  bioMarkdown: 'Bio (Markdown)',
  emailLabel: 'Email',
  websiteLabel: 'Website URL',
  socialLinksHeading: 'Social & Profile Links',
  socialLinksHint: '40+ Linktree-style icons · pasting a URL auto-selects its icon',
  addSocialLink: 'Add Social Link',
  searchPlatformPlaceholder: 'Search platform (Instagram, TikTok, Bandcamp, Are.na, Bluesky…)',
  projectCategoriesLabel: 'Project Categories (comma-separated)',
  uploadImage: 'Upload Image (Auto-WebP)',
  replaceImage: 'Replace Image (Auto-WebP)',
  remove: 'Remove',

  addProjectTitle: 'Add Project',
  editProjectPrefix: 'Edit Project',
  projectEditorSubtitle: 'Cover & gallery auto-convert to lightweight WebP before upload',
  createProject: 'Create Project',
  saveProject: 'Save Project',
  projectTitleLabel: 'Project Title *',
  yearLabel: 'Year',
  categoryLabel: 'Category',
  yourRoleLabel: 'Your Role',
  toolsTagsLabel: 'Tools & Stack Tags (comma-separated)',
  shortSummaryLabel: 'Short Summary (cards & Compact CV)',
  fullDescriptionLabel: 'Full Description (Markdown)',
  coverImageLabel: 'Cover Image',
  galleryImagesLabel: 'Gallery Images',
  addGalleryImages: 'Add Gallery Images',
  externalLinksLabel: 'External Links (GitHub, Demo, Video, Audio)',
  addLink: 'Add Link',
  featuredStar: 'Featured Star',
  includeInExport: 'Include in PDF/DOCX',

  addCvSectionTitle: 'Add CV Section',
  editSectionPrefix: 'Edit Section',
  cvEditorSubtitle: 'Control web visibility, PDF/DOCX export inclusion, and entry order',
  createSection: 'Create Section',
  saveSection: 'Save Section',
  sectionTitleLabel: 'Section Title *',
  layoutTypeLabel: 'Layout Type',
  showOnWebLabel: 'Show on Web Portfolio',
  includeInExportLabel: 'Include in PDF & DOCX Export',
  skillGroupsLabel: 'Skill Groups',
  addGroup: 'Add Group',
  entriesLabel: 'Entries',
  addEntry: 'Add Entry',

  settingsTitle: 'Admin Settings, Access & Backup',
  settingsSubtitle: 'Stealth admin entry, UI language, JSON backups & storage quota',
  hiddenAdminAccess: 'Hidden Admin Access',
  siteConfig: 'Site Configuration',
  browserTabTitle: 'Browser Tab Title',
  defaultThemeLabel: 'Default Theme for First-Time Visitors',
  originalLangLabel: 'Original Content Language',
  defaultVisitorLangLabel: 'Default Visitor Language',
  editorUiLangLabel: 'Editor / Interface UI Language',
  editorUiLangHint: 'Controls buttons, toolbars & editor drawers (saved in this browser).',
  saveSettings: 'Save Settings',
  jsonBackupHeading: 'JSON Backup & Restore',
  exportJsonBackup: 'Export JSON Backup',
  importJsonBackup: 'Import JSON Backup',
  storageHeading: 'Data & Media Storage',
  themeStudioTitle: 'Theme Studio — Custom Color Themes',
  customizeColorsTitle: 'Customize Your Colors',
  saveSiteTheme: 'Save Site Theme',
  saveAndSetDefault: 'Save & Set Default',
  applyCustomTheme: 'Apply Custom Theme',
  translationsTitle: 'Translations Studio (Multilingual)',
  translationsSubtitle: 'Upload or edit manual translation tracks + toggle visitor auto-translation',
  autoTranslateEmpty: 'Auto-Translate Empty Fields',
  retranslateAll: 'Re-Translate All',
  saveTranslation: 'Save Translation',
  allLanguages: 'All Languages',
  createTrack: 'Create Track',
  uploadJson: 'Upload JSON',
  shareMetaTitle: 'Share Preview & Link Metadata',
  shareMetaSubtitle: 'Control the thumbnail, title & description shown when sharing your URL',
  saveShareMeta: 'Save Share Metadata',

  pdfVectorHeading: 'PDF (Vector Print)',
  fullPortfolioPdf: 'Full Portfolio (PDF)',
  compactCvPdf: 'Compact CV (PDF)',
  wordDocHeading: 'Word Document (.docx)',
  fullPortfolioDocx: 'Full Portfolio (.docx)',
  compactCvDocx: 'Compact CV (.docx)',
  builtInPresets: 'Built-In Presets',
  customThemes: 'Custom Themes',
  openThemeStudio: 'Theme Studio (Edit / Create)…',
  customizeColorsMenu: 'Customize Colors…',
  manageTranslations: 'Manage Translations…',
  adminAccessTitle: 'Admin Access',
  adminPasswordLabel: 'Admin Password',
  unlockEditor: 'Unlock Editor',
};

const DICTIONARIES: Record<string, Partial<EditorUiStrings>> = {
  es: {
    editMode: 'Modo Edición',
    visitorPreview: 'Vista Visitante',
    preview: 'Vista previa',
    resumeEditing: 'Seguir editando',
    saving: 'Guardando…',
    profile: 'Perfil',
    addProject: 'Añadir proyecto',
    cvSection: 'Sección CV',
    themes: 'Temas',
    languages: 'Idiomas',
    shareCard: 'Vista al compartir',
    backupAndAccess: 'Copia y Acceso',
    signOut: 'Salir',
    uiLanguage: 'Interfaz',
    uiLangFollowSite: 'Auto (Idioma del sitio)',
    admin: 'Admin',
    edit: 'Editar',
    cancel: 'Cancelar',
    close: 'Cerrar',
    save: 'Guardar',
    write: 'Escribir',
    previewTab: 'Vista previa',
    addSection: 'Añadir sección',
    dragToReorder: 'Arrastra para reordenar',
    clearFiltersToReorder: 'Limpia los filtros para reordenar',
    hiddenDraft: 'Borrador oculto',
    excludedFromExport: 'Excluido de exportación',
    webOn: 'Web: SÍ',
    webOff: 'Web: NO',
    exportOn: 'Exportar: SÍ',
    exportOff: 'Exportar: NO',

    editProfileTitle: 'Editar Perfil y Categorías',
    editProfileSubtitle: 'Identidad, biografía Markdown, redes sociales y categorías',
    saveProfile: 'Guardar perfil',
    avatarLabel: 'Avatar',
    nameLabel: 'Nombre *',
    locationLabel: 'Ubicación',
    taglineLabel: 'Subtítulo / Eslogan',
    rolesLabel: 'Roles (separados por comas)',
    availabilityBadge: 'Insignia de disponibilidad',
    showBadge: 'Mostrar insignia',
    bioMarkdown: 'Biografía (Markdown)',
    emailLabel: 'Correo electrónico',
    websiteLabel: 'Sitio web (URL)',
    socialLinksHeading: 'Redes sociales y enlaces',
    socialLinksHint: 'Más de 40 iconos estilo Linktree · al pegar una URL se detecta el icono',
    addSocialLink: 'Añadir enlace',
    searchPlatformPlaceholder: 'Buscar plataforma (Instagram, TikTok, Bandcamp, Are.na…)',
    projectCategoriesLabel: 'Categorías de proyectos (separadas por comas)',
    uploadImage: 'Subir imagen (Auto-WebP)',
    replaceImage: 'Cambiar imagen (Auto-WebP)',
    remove: 'Quitar',

    addProjectTitle: 'Añadir proyecto',
    editProjectPrefix: 'Editar proyecto',
    projectEditorSubtitle: 'Portada y galería se convierten automáticamente a WebP ligero',
    createProject: 'Crear proyecto',
    saveProject: 'Guardar proyecto',
    projectTitleLabel: 'Título del proyecto *',
    yearLabel: 'Año',
    categoryLabel: 'Categoría',
    yourRoleLabel: 'Tu rol',
    toolsTagsLabel: 'Herramientas y etiquetas (separadas por comas)',
    shortSummaryLabel: 'Resumen breve (tarjetas y CV compacto)',
    fullDescriptionLabel: 'Descripción completa (Markdown)',
    coverImageLabel: 'Imagen de portada',
    galleryImagesLabel: 'Galería de imágenes',
    addGalleryImages: 'Añadir imágenes',
    externalLinksLabel: 'Enlaces externos (GitHub, Demo, Vídeo, Audio)',
    addLink: 'Añadir enlace',
    featuredStar: 'Destacado',
    includeInExport: 'Incluir en PDF/DOCX',

    addCvSectionTitle: 'Añadir sección de CV',
    editSectionPrefix: 'Editar sección',
    cvEditorSubtitle: 'Controla visibilidad web, exportación PDF/DOCX y orden',
    createSection: 'Crear sección',
    saveSection: 'Guardar sección',
    sectionTitleLabel: 'Título de la sección *',
    layoutTypeLabel: 'Tipo de diseño',
    showOnWebLabel: 'Mostrar en la web',
    includeInExportLabel: 'Incluir en PDF y DOCX',
    skillGroupsLabel: 'Grupos de habilidades',
    addGroup: 'Añadir grupo',
    entriesLabel: 'Entradas',
    addEntry: 'Añadir entrada',

    settingsTitle: 'Ajustes, Acceso y Copias',
    settingsSubtitle: 'Acceso oculto, idioma de interfaz, copias JSON y cuota de disco',
    hiddenAdminAccess: 'Acceso Admin Oculto',
    siteConfig: 'Configuración del sitio',
    browserTabTitle: 'Título de la pestaña',
    defaultThemeLabel: 'Tema por defecto para visitantes',
    originalLangLabel: 'Idioma original del contenido',
    defaultVisitorLangLabel: 'Idioma por defecto para visitantes',
    editorUiLangLabel: 'Idioma de la interfaz / editor',
    editorUiLangHint: 'Cambia botones, barras y paneles del editor (guardado en este navegador).',
    saveSettings: 'Guardar ajustes',
    jsonBackupHeading: 'Copia de seguridad JSON',
    exportJsonBackup: 'Exportar copia JSON',
    importJsonBackup: 'Importar copia JSON',
    storageHeading: 'Almacenamiento de datos y medios',
    themeStudioTitle: 'Estudio de Temas — Colores Personalizados',
    customizeColorsTitle: 'Personalizar colores',
    saveSiteTheme: 'Guardar tema del sitio',
    saveAndSetDefault: 'Guardar y usar por defecto',
    applyCustomTheme: 'Aplicar tema personalizado',
    translationsTitle: 'Estudio de Traducciones (Multilingüe)',
    translationsSubtitle: 'Sube o edita traducciones manuales y configura la traducción automática',
    autoTranslateEmpty: 'Autotraducir campos vacíos',
    retranslateAll: 'Retraducir todo',
    saveTranslation: 'Guardar traducción',
    allLanguages: 'Todos los idiomas',
    createTrack: 'Crear idioma',
    uploadJson: 'Subir JSON',
    shareMetaTitle: 'Metadatos y Miniatura al Compartir',
    shareMetaSubtitle: 'Edita la miniatura, título y descripción al compartir tu URL',
    saveShareMeta: 'Guardar metadatos',

    pdfVectorHeading: 'PDF (Impresión vectorial)',
    fullPortfolioPdf: 'Portafolio completo (PDF)',
    compactCvPdf: 'CV compacto (PDF)',
    wordDocHeading: 'Documento Word (.docx)',
    fullPortfolioDocx: 'Portafolio completo (.docx)',
    compactCvDocx: 'CV compacto (.docx)',
    builtInPresets: 'Temas predefinidos',
    customThemes: 'Temas personalizados',
    openThemeStudio: 'Estudio de Temas (Editar / Crear)…',
    customizeColorsMenu: 'Personalizar colores…',
    manageTranslations: 'Gestionar traducciones…',
    adminAccessTitle: 'Acceso Administrador',
    adminPasswordLabel: 'Contraseña de administrador',
    unlockEditor: 'Desbloquear editor',
  },

  fr: {
    editMode: 'Mode Édition',
    visitorPreview: 'Aperçu Visiteur',
    preview: 'Aperçu',
    resumeEditing: 'Reprendre l’édition',
    saving: 'Enregistrement…',
    profile: 'Profil',
    addProject: 'Ajouter un projet',
    cvSection: 'Section CV',
    themes: 'Thèmes',
    languages: 'Langues',
    shareCard: 'Partage',
    backupAndAccess: 'Sauvegarde & Accès',
    signOut: 'Déconnexion',
    uiLanguage: 'Interface',
    uiLangFollowSite: 'Auto (Langue du site)',
    edit: 'Modifier',
    cancel: 'Annuler',
    close: 'Fermer',
    save: 'Enregistrer',
    write: 'Écrire',
    previewTab: 'Aperçu',
    addSection: 'Ajouter une section',
    dragToReorder: 'Glisser pour réordonner',
    clearFiltersToReorder: 'Effacez les filtres pour réordonner',
    hiddenDraft: 'Brouillon masqué',
    excludedFromExport: 'Exclu de l’export',
    webOn: 'Web : OUI',
    webOff: 'Web : NON',
    exportOn: 'Export : OUI',
    exportOff: 'Export : NON',
    editProfileTitle: 'Modifier Profil & Catégories',
    saveProfile: 'Enregistrer le profil',
    socialLinksHeading: 'Réseaux sociaux & liens',
    addSocialLink: 'Ajouter un lien',
    addProjectTitle: 'Ajouter un projet',
    editProjectPrefix: 'Modifier le projet',
    createProject: 'Créer le projet',
    saveProject: 'Enregistrer le projet',
    addCvSectionTitle: 'Ajouter une section CV',
    editSectionPrefix: 'Modifier la section',
    createSection: 'Créer la section',
    saveSection: 'Enregistrer la section',
    settingsTitle: 'Paramètres, Accès & Sauvegarde',
    siteConfig: 'Configuration du site',
    editorUiLangLabel: 'Langue de l’interface / éditeur',
    saveSettings: 'Enregistrer',
    exportJsonBackup: 'Exporter JSON',
    importJsonBackup: 'Importer JSON',
    themeStudioTitle: 'Studio de Thèmes — Couleurs personnalisées',
    saveSiteTheme: 'Enregistrer le thème',
    saveAndSetDefault: 'Enregistrer par défaut',
    translationsTitle: 'Studio de Traductions',
    autoTranslateEmpty: 'Auto-traduire les champs vides',
    retranslateAll: 'Tout retraduire',
    saveTranslation: 'Enregistrer la traduction',
    allLanguages: 'Toutes les langues',
    createTrack: 'Créer une langue',
    uploadJson: 'Importer JSON',
    shareMetaTitle: 'Aperçu de Partage & Métadonnées',
    shareMetaSubtitle: 'Contrôlez la miniature, le titre et la description lors du partage',
    saveShareMeta: 'Enregistrer les métadonnées',
    fullPortfolioPdf: 'Portfolio complet (PDF)',
    compactCvPdf: 'CV compact (PDF)',
    fullPortfolioDocx: 'Portfolio complet (.docx)',
    compactCvDocx: 'CV compact (.docx)',
    openThemeStudio: 'Studio de Thèmes (Modifier / Créer)…',
    customizeColorsMenu: 'Personnaliser les couleurs…',
    manageTranslations: 'Gérer les traductions…',
    adminAccessTitle: 'Accès Administrateur',
    adminPasswordLabel: 'Mot de passe administrateur',
    unlockEditor: 'Déverrouiller l’éditeur',
  },

  de: {
    editMode: 'Bearbeitungsmodus',
    visitorPreview: 'Besucheransicht',
    preview: 'Vorschau',
    resumeEditing: 'Weiter bearbeiten',
    saving: 'Speichern…',
    profile: 'Profil',
    addProject: 'Projekt hinzufügen',
    cvSection: 'CV-Abschnitt',
    themes: 'Themes',
    languages: 'Sprachen',
    shareCard: 'Link-Vorschau',
    backupAndAccess: 'Backup & Zugang',
    signOut: 'Abmelden',
    uiLanguage: 'UI',
    uiLangFollowSite: 'Auto (Seitensprache)',
    edit: 'Bearbeiten',
    cancel: 'Abbrechen',
    close: 'Schließen',
    save: 'Speichern',
    write: 'Schreiben',
    previewTab: 'Vorschau',
    addSection: 'Abschnitt hinzufügen',
    hiddenDraft: 'Versteckter Entwurf',
    webOn: 'Web: AN',
    webOff: 'Web: AUS',
    exportOn: 'Export: AN',
    exportOff: 'Export: AUS',
    editProfileTitle: 'Profil & Kategorien bearbeiten',
    saveProfile: 'Profil speichern',
    socialLinksHeading: 'Social & Profil-Links',
    addSocialLink: 'Link hinzufügen',
    addProjectTitle: 'Projekt hinzufügen',
    editProjectPrefix: 'Projekt bearbeiten',
    createProject: 'Projekt erstellen',
    saveProject: 'Projekt speichern',
    settingsTitle: 'Einstellungen, Zugang & Backup',
    siteConfig: 'Seiteneinstellungen',
    editorUiLangLabel: 'Oberflächen- / Editor-Sprache',
    saveSettings: 'Einstellungen speichern',
    exportJsonBackup: 'JSON-Backup exportieren',
    importJsonBackup: 'JSON-Backup importieren',
    themeStudioTitle: 'Theme-Studio — Eigene Farbthemes',
    saveSiteTheme: 'Theme speichern',
    translationsTitle: 'Übersetzungs-Studio',
    autoTranslateEmpty: 'Leere Felder automatisch übersetzen',
    saveTranslation: 'Übersetzung speichern',
    allLanguages: 'Alle Sprachen',
    manageTranslations: 'Übersetzungen verwalten…',
    adminAccessTitle: 'Admin-Zugang',
    adminPasswordLabel: 'Admin-Passwort',
    unlockEditor: 'Editor entsperren',
  },

  pt: {
    editMode: 'Modo Edição',
    visitorPreview: 'Prévia Visitante',
    preview: 'Prévia',
    resumeEditing: 'Voltar a editar',
    saving: 'Salvando…',
    profile: 'Perfil',
    addProject: 'Adicionar projeto',
    cvSection: 'Seção CV',
    themes: 'Temas',
    languages: 'Idiomas',
    shareCard: 'Prévia de Link',
    backupAndAccess: 'Backup e Acesso',
    signOut: 'Sair',
    uiLanguage: 'Interface',
    uiLangFollowSite: 'Auto (Idioma do site)',
    edit: 'Editar',
    cancel: 'Cancelar',
    close: 'Fechar',
    save: 'Salvar',
    write: 'Escrever',
    previewTab: 'Prévia',
    addSection: 'Adicionar seção',
    webOn: 'Web: SIM',
    webOff: 'Web: NÃO',
    exportOn: 'Exportar: SIM',
    exportOff: 'Exportar: NÃO',
    editProfileTitle: 'Editar Perfil e Categorias',
    saveProfile: 'Salvar perfil',
    socialLinksHeading: 'Redes sociais e links',
    addSocialLink: 'Adicionar link',
    addProjectTitle: 'Adicionar projeto',
    createProject: 'Criar projeto',
    saveProject: 'Salvar projeto',
    settingsTitle: 'Configurações, Acesso e Backup',
    editorUiLangLabel: 'Idioma da interface / editor',
    saveSettings: 'Salvar configurações',
    translationsTitle: 'Estúdio de Traduções',
    saveTranslation: 'Salvar tradução',
    manageTranslations: 'Gerenciar traduções…',
    adminAccessTitle: 'Acesso Admin',
    unlockEditor: 'Desbloquear editor',
  },

  it: {
    editMode: 'Modalità Modifica',
    visitorPreview: 'Anteprima Visitatore',
    preview: 'Anteprima',
    resumeEditing: 'Riprendi modifica',
    saving: 'Salvataggio…',
    profile: 'Profilo',
    addProject: 'Nuovo progetto',
    cvSection: 'Sezione CV',
    themes: 'Temi',
    languages: 'Lingue',
    backupAndAccess: 'Backup e Accesso',
    signOut: 'Esci',
    uiLanguage: 'Interfaccia',
    uiLangFollowSite: 'Auto (Lingua del sito)',
    edit: 'Modifica',
    cancel: 'Annulla',
    close: 'Chiudi',
    save: 'Salva',
    editProfileTitle: 'Modifica Profilo e Categorie',
    saveProfile: 'Salva profilo',
    socialLinksHeading: 'Social e link profilo',
    addSocialLink: 'Aggiungi link',
    settingsTitle: 'Impostazioni, Accesso e Backup',
    editorUiLangLabel: 'Lingua interfaccia / editor',
    saveSettings: 'Salva impostazioni',
    translationsTitle: 'Studio Traduzioni',
    saveTranslation: 'Salva traduzione',
    manageTranslations: 'Gestisci traduzioni…',
    unlockEditor: 'Sblocca editor',
  },

  nl: {
    editMode: 'Bewerkmodus',
    visitorPreview: 'Bezoekersvoorbeeld',
    preview: 'Voorbeeld',
    resumeEditing: 'Verder bewerken',
    saving: 'Opslaan…',
    profile: 'Profiel',
    addProject: 'Project toevoegen',
    cvSection: 'CV-sectie',
    themes: 'Thema’s',
    languages: 'Talen',
    backupAndAccess: 'Back-up & Toegang',
    signOut: 'Uitloggen',
    uiLanguage: 'UI',
    uiLangFollowSite: 'Auto (Sitetaal)',
    edit: 'Bewerken',
    cancel: 'Annuleren',
    close: 'Sluiten',
    save: 'Opslaan',
    editorUiLangLabel: 'Interface- / editor-taal',
    manageTranslations: 'Vertalingen beheren…',
    unlockEditor: 'Editor ontgrendelen',
  },

  ja: {
    editMode: '編集モード',
    visitorPreview: '閲覧者プレビュー',
    preview: 'プレビュー',
    resumeEditing: '編集に戻る',
    saving: '保存中…',
    profile: 'プロフィール',
    addProject: 'プロジェクト追加',
    cvSection: '経歴セクション',
    themes: 'テーマ',
    languages: '言語',
    backupAndAccess: 'バックアップ・設定',
    signOut: 'ログアウト',
    uiLanguage: 'UI言語',
    uiLangFollowSite: '自動（サイト言語）',
    edit: '編集',
    cancel: 'キャンセル',
    close: '閉じる',
    save: '保存',
    saveProfile: 'プロフィールを保存',
    socialLinksHeading: 'SNS・リンク',
    addSocialLink: 'リンクを追加',
    editorUiLangLabel: 'エディター / UI言語',
    saveSettings: '設定を保存',
    translationsTitle: '翻訳スタジオ',
    saveTranslation: '翻訳を保存',
    manageTranslations: '翻訳を管理…',
    unlockEditor: 'エディターを開く',
  },

  'zh-cn': {
    editMode: '编辑模式',
    visitorPreview: '访客预览',
    preview: '预览',
    resumeEditing: '继续编辑',
    saving: '保存中…',
    profile: '个人简介',
    addProject: '添加项目',
    cvSection: '履历栏目',
    themes: '主题',
    languages: '多语言',
    backupAndAccess: '备份与访问',
    signOut: '退出',
    uiLanguage: '界面语言',
    uiLangFollowSite: '自动（跟随站点语言）',
    edit: '编辑',
    cancel: '取消',
    close: '关闭',
    save: '保存',
    saveProfile: '保存简介',
    socialLinksHeading: '社交与个人链接',
    addSocialLink: '添加链接',
    editorUiLangLabel: '编辑器 / 界面语言',
    saveSettings: '保存设置',
    translationsTitle: '翻译工作室',
    saveTranslation: '保存翻译',
    manageTranslations: '管理翻译…',
    unlockEditor: '解锁编辑器',
  },

  ko: {
    editMode: '편집 모드',
    visitorPreview: '방문자 미리보기',
    preview: '미리보기',
    resumeEditing: '편집 계속',
    saving: '저장 중…',
    profile: '프로필',
    addProject: '프로젝트 추가',
    cvSection: 'CV 섹션',
    themes: '테마',
    languages: '언어',
    backupAndAccess: '백업 및 접근',
    signOut: '로그아웃',
    uiLanguage: 'UI 언어',
    uiLangFollowSite: '자동 (사이트 언어)',
    edit: '편집',
    cancel: '취소',
    close: '닫기',
    save: '저장',
    saveProfile: '프로필 저장',
    socialLinksHeading: '소셜 및 프로필 링크',
    addSocialLink: '링크 추가',
    editorUiLangLabel: '에디터 / 인터페이스 언어',
    saveSettings: '설정 저장',
    translationsTitle: '번역 스튜디오',
    saveTranslation: '번역 저장',
    manageTranslations: '번역 관리…',
    unlockEditor: '에디터 잠금 해제',
  },

  ar: {
    editMode: 'وضع التحرير',
    visitorPreview: 'معاينة الزائر',
    preview: 'معاينة',
    resumeEditing: 'متابعة التحرير',
    saving: 'جارٍ الحفظ…',
    profile: 'الملف',
    addProject: 'إضافة مشروع',
    cvSection: 'قسم السيرة',
    themes: 'المظاهر',
    languages: 'اللغات',
    backupAndAccess: 'النسخ والدخول',
    signOut: 'خروج',
    uiLanguage: 'لغة الواجهة',
    uiLangFollowSite: 'تلقائي (لغة الموقع)',
    edit: 'تعديل',
    cancel: 'إلغاء',
    close: 'إغلاق',
    save: 'حفظ',
    saveProfile: 'حفظ الملف',
    socialLinksHeading: 'الروابط الاجتماعية',
    addSocialLink: 'إضافة رابط',
    editorUiLangLabel: 'لغة واجهة المحرر',
    saveSettings: 'حفظ الإعدادات',
    translationsTitle: 'استوديو الترجمة',
    saveTranslation: 'حفظ الترجمة',
    manageTranslations: 'إدارة الترجمات…',
    unlockEditor: 'فتح المحرر',
  },
};

/** Returns the localized editor and admin interface strings for a language code, falling back to English. */
export function getEditorUiStrings(langCode: string): EditorUiStrings {
  const lower = langCode.toLowerCase();
  const dict = DICTIONARIES[lower] || DICTIONARIES[lower.split('-')[0]] || {};
  return { ...EN, ...dict };
}
