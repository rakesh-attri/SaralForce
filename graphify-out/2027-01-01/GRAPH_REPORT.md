# Graph Report - sf-object-creator  (2027-01-01)

## Corpus Check
- 354 files · ~509,948 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3902 nodes · 12599 edges · 128 communities (125 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 558 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `67023035`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sandboxes.js
- deploy.js
- app-tabs.js
- El
- App
- release-deploy.js
- org-logins-ui.js
- useFfSession
- session-state.js
- llm-stream.test.js
- ai.js
- core/org-guide.js
- omni-api.js
- metadata-soap.js
- dev-server.js
- compKey
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- zip.js
- omni-datamapper.js
- tabs/org-guide.js
- background.js
- tabs/access.js
- cmdt-data.js
- mock-release.js
- release-compare.js
- omnistudio.js
- metadata-xml.js
- code-outline.js
- manifest.json
- ai-builder.test.js
- metadata-new.js
- object-builder-rules.js
- core/access.js
- llm.js
- metadata-views.js
- tabs/metadata.js
- release-impact.js
- metadata-quality.js
- ai-builder-ui.js
- soql-complete.js
- handbook-plus.js
- metadata-deploy.js
- metadata-save.js
- metadata-flow-scan.js
- package.json
- ai.js
- release-manual.js
- inspector.js
- tabs/release-history.js
- docs/FEATURES.md
- sharing-compare.js
- handbook.js
- llm-service.js
- metadata-templates.js
- access-data.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- record-nav-ui.js
- object-creator.js
- ai-flows-api.js
- spec.js
- org-oauth.js
- ai-usage.js
- manual-actions.js
- package.js
- core/metadata.js
- mock-omni.js
- readme-screenshots.js
- with
- org-vault.js
- sf-client.js
- import-run.js
- button.js
- showcase.js
- SaralForce Privacy Policy
- export.js
- SandboxesView
- analytics-api.js
- ai-flows.test.js
- mock-sandboxes.js
- index.js
- palette.js
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- mock-flows.js
- ref_node_test
- XML
- core/data-lock.js
- sessionError
- logs.js
- import-undo.js
- .deployObject
- ai-flows-ui.js
- import-run.test.js
- list-view.js
- deploy-api.js
- apex-lint.js
- plan-editor-ui.js
- ai-fallback.test.js
- import-map.js
- release-sandboxes.js
- ai-flows.test.js
- mock-import.js
- dashboard.js
- createImportUndo
- coverage-run.js
- decompile.js
- release-state.js
- import.js
- theme.js
- sandbox-api.js
- friendly-error.js
- messaging.js
- compile.js
- unit/import-undo.test.js
- Verified bugs in v1.6.0
- omni-datamapper.test.js
- shared/data-lock.js
- import-run.test.js
- auto-lock-worker.test.js
- extractSteps

## God Nodes (most connected - your core abstractions)
1. `App` - 100 edges
2. `DeployView()` - 73 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 58 edges
5. `confirmDialog()` - 54 edges
6. `escapeSoqlString()` - 52 edges
7. `queryAll()` - 49 edges
8. `safeCopyText()` - 49 edges
9. `downloadText()` - 46 edges
10. `bytesToText()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `swap()` --calls--> `toSandboxHosts()`  [EXTRACTED]
  test/unit/sandbox-prod-urls.test.js → addon/core/sandboxes.js
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `masked()` --calls--> `createMask()`  [EXTRACTED]
  test/unit/ai-mask.test.js → addon/core/ai-mask.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (128 total, 3 thin omitted)

### Community 0 - "sandboxes.js"
Cohesion: 0.09
Nodes (34): ageDays(), ageTone(), backupMatchesOrg(), backupOrigin(), endpointKind(), hostLabel(), id15(), isInvalidEmail() (+26 more)

### Community 1 - "deploy.js"
Cohesion: 0.04
Nodes (78): ALL_TYPES, arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+70 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (62): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+54 more)

### Community 3 - "El"
Cohesion: 0.22
Nodes (3): El, el(), item()

### Community 5 - "release-deploy.js"
Cohesion: 0.10
Nodes (44): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+36 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.08
Nodes (42): autoLockLabel(), LOCKED, ENV_LABELS, MAX_ORGS, MIN_PIN, MIN_UNLOCK_PIN, pinError(), validateOrg() (+34 more)

### Community 7 - "useFfSession"
Cohesion: 0.12
Nodes (49): logsAskLlm(), fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), useFfSession(), FFBadge(), useUndoEntries() (+41 more)

### Community 8 - "session-state.js"
Cohesion: 0.16
Nodes (29): addHistory(), apiLinks(), byteSize(), changesOrg(), formatXml(), METHODS, normalizePath(), prettyBody() (+21 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (22): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), ClaudeProvider, headers(), stopReasonError(), finishCheck() (+14 more)

### Community 10 - "ai.js"
Cohesion: 0.08
Nodes (56): askAiJson(), pickObjectsForPrompt(), formatSoql(), apexAiCheck(), ASK_ORG_SYSTEM, CODE_KIND_BRIEF, DEPLOY_CHAT_SYSTEM, describeForPrompt() (+48 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (43): layoutGraph(), noOverlap(), sizeOf(), wrapText(), anchor(), apexFacts(), areaRanking(), asList() (+35 more)

### Community 12 - "omni-api.js"
Cohesion: 0.14
Nodes (27): fromRecords(), mapperType(), recordToTags(), sourcesNote(), allFields(), allRecords(), builderUrl(), capCache (+19 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.16
Nodes (31): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+23 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (56): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+48 more)

### Community 15 - "compKey"
Cohesion: 0.14
Nodes (20): compKey(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY() (+12 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.08
Nodes (29): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Free (test) AI provider (+21 more)

### Community 17 - "report-spec.js"
Cohesion: 0.19
Nodes (21): arr(), CHART_FROM_SF, CHART_TYPE_MAP, CHART_TYPES, chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS, DATE_GRANULARITIES (+13 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.09
Nodes (33): APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel(), editorLine(), LEVEL_ORDER, nilOrText(), outdent() (+25 more)

### Community 20 - "zip.js"
Cohesion: 0.12
Nodes (30): base64ToBytes(), bytesToBase64(), crc32(), CRC_TABLE, dec, deflateRaw(), enc, textToBytes() (+22 more)

### Community 21 - "omni-datamapper.js"
Cohesion: 0.14
Nodes (23): buildModel(), checkSample(), diffDataMappers(), diffSummary(), ENTITIES, filterText(), HEADER, leafPaths() (+15 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.08
Nodes (60): storyText(), handbookPrompt(), suggestedQuestions(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness(), orgGuideEli5() (+52 more)

### Community 23 - "background.js"
Cohesion: 0.11
Nodes (46): autoLockMinutes(), CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), dataLock, dropOldUndoCopies() (+38 more)

### Community 24 - "tabs/access.js"
Cohesion: 0.13
Nodes (25): diffSummary(), filterMatrix(), markUnreadSections(), matchPermSet(), matchUser(), mergeCompareData(), pickKey(), splitPick() (+17 more)

### Community 25 - "cmdt-data.js"
Cohesion: 0.24
Nodes (20): cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult(), toApiName() (+12 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (47): dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys (+39 more)

### Community 27 - "release-compare.js"
Cohesion: 0.06
Nodes (89): permissionHolders(), AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes() (+81 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.12
Nodes (32): diffCsvRows(), formulas(), mappings(), orderNote(), toCsv(), omniCapability(), procFiles(), usedBy() (+24 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.16
Nodes (29): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+21 more)

### Community 30 - "code-outline.js"
Cohesion: 0.23
Nodes (18): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+10 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (34): action, default_icon, default_popup, default_title, background, service_worker, type, commands (+26 more)

### Community 32 - "ai-builder.test.js"
Cohesion: 0.13
Nodes (28): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+20 more)

### Community 33 - "metadata-new.js"
Cohesion: 0.09
Nodes (30): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), CMDT_FIELD_TYPES, AURA_INTERFACES, AURA_TEMPLATES (+22 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.12
Nodes (31): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, FIELD_TYPES, findBalancedEnd(), firstObjectIn(), FORMULA_WORDS (+23 more)

### Community 35 - "core/access.js"
Cohesion: 0.12
Nodes (30): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+22 more)

### Community 36 - "llm.js"
Cohesion: 0.08
Nodes (48): createMask(), mask(), token(), isCard(), MASK_NOTE, PHONES, SECRETS, TOKEN (+40 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.21
Nodes (27): fileIcon(), fileLabel(), ALL_EVENTS, ApexView(), AURA_EXT, AURA_ORDER, AuraView(), byId() (+19 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.07
Nodes (53): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, explainMetadata(), AnalysisReport(), analysisSectionKind(), parseAnalysisSections() (+45 more)

### Community 39 - "release-impact.js"
Cohesion: 0.12
Nodes (32): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+24 more)

### Community 40 - "metadata-quality.js"
Cohesion: 0.19
Nodes (20): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+12 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (35): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+27 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "handbook-plus.js"
Cohesion: 0.17
Nodes (23): accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress(), explainFlexiPage(), lc() (+15 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.17
Nodes (23): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+15 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.17
Nodes (25): lintText(), AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource() (+17 more)

### Community 46 - "metadata-flow-scan.js"
Cohesion: 0.10
Nodes (37): asList(), CAN_FAIL, countIssues(), ELEMENTS, FLOW_RULES, idsIn(), insideLoop(), issuesText() (+29 more)

### Community 47 - "package.json"
Cohesion: 0.07
Nodes (34): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+26 more)

### Community 48 - "ai.js"
Cohesion: 0.19
Nodes (21): AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly(), expectedPaths() (+13 more)

### Community 49 - "release-manual.js"
Cohesion: 0.21
Nodes (16): detectSteps(), mergeRunbook(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt(), stepsFromAi() (+8 more)

### Community 50 - "inspector.js"
Cohesion: 0.24
Nodes (13): defaultApiVersion, getMyDomain(), startSalesforceLogin(), Constants, getBrowserType(), getClientId(), getExtensionId(), getPKCEParameters() (+5 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.08
Nodes (71): componentsFromZip(), membersFromKeys(), presetTypes(), splitKey(), typeLabel(), names(), DRIFT_LABELS, driftRows() (+63 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 54 - "handbook.js"
Cohesion: 0.13
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 55 - "llm-service.js"
Cohesion: 0.07
Nodes (41): setShowUsageToast(), openInspectorInNewTab(), setOpenInspectorInNewTab(), CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl() (+33 more)

### Community 56 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 57 - "access-data.js"
Cohesion: 0.17
Nodes (25): combineAccess(), soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames(), loadPermSetList(), loadPermSetsWithPerms() (+17 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.11
Nodes (44): normalizeGroupSpec(), listViewXml(), matchUsers(), normalizeRecordSpec(), chartRowsFromRun(), detailRowsFromRun(), toReportMetadata(), activeUsers() (+36 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.19
Nodes (20): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), An (+12 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "record-nav-ui.js"
Cohesion: 0.21
Nodes (19): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+11 more)

### Community 62 - "object-creator.js"
Cohesion: 0.06
Nodes (49): buildChatEntry(), CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState() (+41 more)

### Community 63 - "ai-flows-api.js"
Cohesion: 0.47
Nodes (9): flowBuilderPath(), activateFlow(), flowExists(), loadFlowVersion(), quote(), saveFlow(), tooling(), toolingQuery() (+1 more)

### Community 64 - "spec.js"
Cohesion: 0.19
Nodes (20): apiNameOf(), addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "org-oauth.js"
Cohesion: 0.17
Nodes (23): base64url(), buildAuthUrl(), DEFAULT_CLIENT_ID, exchangeCode(), makePkce(), OAUTH_SCOPE, postForm(), postToken() (+15 more)

### Community 66 - "ai-usage.js"
Cohesion: 0.10
Nodes (50): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+42 more)

### Community 67 - "manual-actions.js"
Cohesion: 0.27
Nodes (19): baseUsername(), ACTION_EFFECT, ACTIONS, activateFlows(), assignPermsets(), copyCustomSettings(), copyGroupMembers(), ctxFor() (+11 more)

### Community 68 - "package.js"
Cohesion: 0.10
Nodes (16): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+8 more)

### Community 69 - "core/metadata.js"
Cohesion: 0.19
Nodes (18): asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps() (+10 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.18
Nodes (18): BOOL_TAGS, dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula(), item() (+10 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.10
Nodes (21): runs-on, steps, runs-on, steps, BROWSER_CHANNEL, jobs, browser, check (+13 more)

### Community 73 - "org-vault.js"
Cohesion: 0.14
Nodes (30): takePendingLogin(), AUTOLOGIN_MARK, CAPTURE_TTL_MS, captureOffer(), dec, deleteOrg(), enc, ENVIRONMENTS (+22 more)

### Community 74 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 75 - "import-run.js"
Cohesion: 0.16
Nodes (17): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), ffBuildCollectionsChunk(), ffFailChunk(), ffFormatSaveErrors(), ffImportRowNum() (+9 more)

### Community 76 - "button.js"
Cohesion: 0.08
Nodes (67): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), buttonLabel(), checkSaveOffer(), clampPx() (+59 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "export.js"
Cohesion: 0.08
Nodes (45): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit(), soqlTopLimit() (+37 more)

### Community 80 - "SandboxesView"
Cohesion: 0.18
Nodes (20): licenseOf(), nextRefresh(), sandboxNameError(), backupCandidates(), backupRows(), backupSandbox(), createSandbox(), deleteSandbox() (+12 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.13
Nodes (23): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, dashboardContext(), folderApply() (+15 more)

### Community 82 - "ai-flows.test.js"
Cohesion: 0.33
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), isSandbox() (+1 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.09
Nodes (23): dashboardKind, groupKind, list(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+15 more)

### Community 85 - "palette.js"
Cohesion: 0.12
Nodes (28): escapeSosl(), findRecords(), inRecords(), LIMITS, META_KINDS, NAME_FIELDS, norm(), objectActions() (+20 more)

### Community 86 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, copy-react, dev, lint, package, readme-shots, snapshots, test (+1 more)

### Community 87 - "copy-react.cjs"
Cohesion: 0.25
Nodes (5): addonDir, files, fs, nodeModulesDir, path

### Community 88 - "mock-github.js"
Cohesion: 0.43
Nodes (5): githubState(), mockGithub(), resetGithub(), seed(), sha()

### Community 89 - "mock-access-metadata.js"
Cohesion: 0.43
Nodes (6): accessTables(), iso(), metadataTables(), permissionSetDescribe, PERMS, perms()

### Community 90 - "mock-flows.js"
Cohesion: 0.21
Nodes (9): addFlowDescribes(), flows, flowsLlm(), flowsRest(), pick(), PLANS, sampleOf(), SEEDED_FLOW (+1 more)

### Community 91 - "ref_node_test"
Cohesion: 0.08
Nodes (19): CLAUDE_DEFAULT_MODEL, LLM_PROVIDERS, org, byId(), enterPin(), freePort(), loadCsv(), mockOrg() (+11 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "core/data-lock.js"
Cohesion: 0.08
Nodes (42): AUTO_LOCK_DEFAULT, AUTO_LOCK_MINUTES, lockDue(), AES, dataLockService(), sessionPair(), isSessionKid(), keyPair() (+34 more)

### Community 95 - "logs.js"
Cohesion: 0.09
Nodes (50): isLogTruncated(), escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), apiVersion, sfConn, appTabsResolveCurrentUserId() (+42 more)

### Community 96 - "import-undo.js"
Cohesion: 0.14
Nodes (15): cleanUndoCopies(), confirmUndo(), equal(), heldBack(), NUMERIC, planUndo(), surplusCopies(), UNDO_KEEP_RUNS (+7 more)

### Community 97 - ".deployObject"
Cohesion: 0.14
Nodes (7): isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName(), escapeSoqlString(), isGuestProfile()

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.19
Nodes (21): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+13 more)

### Community 99 - "import-run.test.js"
Cohesion: 0.40
Nodes (14): ffBuildBulkCsv(), ffDataResultFiles(), createImportRuns(), collect(), finish(), follow(), keepUndo(), patch() (+6 more)

### Community 100 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 101 - "deploy-api.js"
Cohesion: 0.13
Nodes (29): chunk(), keepListRow(), mergeZipFiles(), STANDARD_VALUE_SETS, reportSessionExpired(), cancelDeploy(), connFor(), ctxFor() (+21 more)

### Community 102 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 103 - "plan-editor-ui.js"
Cohesion: 0.20
Nodes (18): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+10 more)

### Community 104 - "ai-fallback.test.js"
Cohesion: 0.23
Nodes (9): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+1 more)

### Community 105 - "import-map.js"
Cohesion: 0.13
Nodes (20): FF_NUMBER_TYPES, ffIsSfId(), ffMappingProblems(), ffNormalizeImportValue(), ffPlainNumber(), ffPrepareRows(), ffSetsField(), ffValidateImport() (+12 more)

### Community 106 - "release-sandboxes.js"
Cohesion: 0.23
Nodes (18): stripInvalid(), toSandboxHosts(), abortJobs(), checkDeliverability(), deactivate(), fixInvalidEmails(), freezeUsers(), invalidEmailUsers() (+10 more)

### Community 107 - "ai-flows.test.js"
Cohesion: 0.17
Nodes (14): chatSystem(), chatUser(), contextText(), parsePlan(), planSystem(), planUser(), SAMPLES, specSystem() (+6 more)

### Community 108 - "mock-import.js"
Cohesion: 0.30
Nodes (11): body(), csv(), importRest(), jobs, jobState(), newId(), nextStamp(), received (+3 more)

### Community 110 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply() (+3 more)

### Community 111 - "createImportUndo"
Cohesion: 0.27
Nodes (16): isSfId(), createImportUndo(), before(), complete(), discard(), forget(), job(), plan() (+8 more)

### Community 112 - "coverage-run.js"
Cohesion: 0.12
Nodes (32): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+24 more)

### Community 113 - "decompile.js"
Cohesion: 0.22
Nodes (11): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+3 more)

### Community 114 - "release-state.js"
Cohesion: 0.14
Nodes (19): ORG_KIND_FIELDS, ORG_KIND_LABEL, dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight() (+11 more)

### Community 115 - "import.js"
Cohesion: 0.08
Nodes (53): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), csvEscape(), csvProblemText(), decodeCsvBytes(), guardFormula() (+45 more)

### Community 116 - "theme.js"
Cohesion: 0.20
Nodes (12): applyTheme(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark(), THEME_KEY (+4 more)

### Community 117 - "sandbox-api.js"
Cohesion: 0.23
Nodes (15): addIds(), asList(), flowOutsideReasons(), restoreOrder(), restoreRecord(), endpoints(), idList(), INFO_FIELDS (+7 more)

### Community 118 - "friendly-error.js"
Cohesion: 0.70
Nodes (3): cleanDetail(), friendlyError(), RULES

### Community 119 - "messaging.js"
Cohesion: 0.25
Nodes (12): getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord(), runningAsExtensionPage() (+4 more)

### Community 120 - "compile.js"
Cohesion: 0.24
Nodes (8): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, OPS, WEEKDAYS

### Community 121 - "unit/import-undo.test.js"
Cohesion: 0.21
Nodes (11): idChecksum(), isCheckedId(), looksLikeId(), plainId(), UNDO_KEEP_MS, upsertQueries(), [A, B], fakeOrg() (+3 more)

### Community 122 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 123 - "omni-datamapper.test.js"
Cohesion: 0.24
Nodes (11): decodeXml(), fieldRefs(), flatFields(), parseDataMapper(), referencesTo(), searchDataMappers(), dataMapperFromText(), demo (+3 more)

### Community 124 - "shared/data-lock.js"
Cohesion: 0.30
Nodes (10): ask(), lockBytes(), lockInfo(), lockJson(), unlockBytes(), unlockJsonAll(), openDb(), partsOf() (+2 more)

### Community 125 - "import-run.test.js"
Cohesion: 0.24
Nodes (6): bulkSpec(), makeStore(), memoryJournal(), spec(), tick(), until()

### Community 126 - "auto-lock-worker.test.js"
Cohesion: 0.20
Nodes (3): local, now, session

### Community 127 - "extractSteps"
Cohesion: 0.39
Nodes (9): addPath(), counts(), extractSteps(), healthChecks(), ioTree(), loadObjects(), summary(), Overview() (+1 more)

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 766 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `tabs/metadata.js` to `ai-fallback.test.js`, `button.js`, `SaralForce browser extension`, `inspector.js`, `background.js`, `llm-service.js`, `object-creator.js`, `manifest.json`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09176788124156546 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `logs.js` to `app-tabs.js`, `release-deploy.js`, `useFfSession`, `session-state.js`, `ai.js`, `omni-api.js`, `cmdt-data.js`, `release-compare.js`, `metadata-views.js`, `tabs/metadata.js`, `release-impact.js`, `metadata-deploy.js`, `metadata-save.js`, `metadata-flow-scan.js`, `inspector.js`, `access-data.js`, `ai-builder-api.js`, `record-nav-ui.js`, `object-creator.js`, `ai-flows-api.js`, `manual-actions.js`, `export.js`, `analytics-api.js`, `ai-flows-ui.js`, `deploy-api.js`, `coverage-run.js`, `import.js`, `sandbox-api.js`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.042105263157894736 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App` to `.deployObject`, `metadata-soap.js`, `tour-runner.js`, `theme.js`, `messaging.js`, `metadata-xml.js`, `object-creator.js`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._