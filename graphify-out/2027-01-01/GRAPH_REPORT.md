# Graph Report - sf-object-creator  (2026-12-31)

## Corpus Check
- 334 files · ~494,153 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3739 nodes · 12066 edges · 123 communities (121 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 546 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `87c38b5c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- builder-fixes.test.js
- App
- release-deploy.js
- org-logins-ui.js
- useFfSession
- session-state.js
- llm-stream.test.js
- tabs/soql.js
- core/org-guide.js
- apex.js
- metadata-soap.js
- dev-server.js
- approvals.js
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- DiffView
- .render
- tabs/org-guide.js
- background.js
- deploy-errors.js
- ref_node_assert
- mock-release.js
- release.js
- omnistudio.js
- metadata-xml.js
- options.js
- manifest.json
- ai-builder.test.js
- metadata-new.js
- object-builder-rules.js
- tabs/access.js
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
- omni-datamapper.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- record-nav-ui.js
- object-creator.js
- ai-flows-api.js
- sandboxes.js
- org-oauth.js
- ai-usage.js
- Metadata browser
- package.js
- github.js
- mock-omni.js
- readme-screenshots.js
- with
- org-vault.js
- sf-client.js
- import-run.js
- button.js
- showcase.js
- SaralForce Privacy Policy
- import-state.js
- import.js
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
- visual-snapshots.js
- XML
- org-login-worker.test.js
- sessionError
- users.js
- import-undo.test.js
- .deployObject
- ai-flows-ui.js
- import-run.test.js
- list-view.js
- deploy-api.js
- apex-lint.js
- pinError
- logs.js
- import-map.js
- org-guide-data.js
- omni-api.js
- mock-import.js
- security.test.js
- export.js
- safeCopyText
- manual-actions.js
- release-state.js
- import-related.test.js
- theme.js
- code-ai.js
- ui.js
- import-undo-ui.js
- sandbox-backups-refresh.test.js
- SandboxForm
- Always use the latest API rule

## God Nodes (most connected - your core abstractions)
1. `App` - 100 edges
2. `DeployView()` - 73 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 58 edges
5. `escapeSoqlString()` - 52 edges
6. `confirmDialog()` - 52 edges
7. `safeCopyText()` - 49 edges
8. `queryAll()` - 47 edges
9. `downloadText()` - 46 edges
10. `FFBadge()` - 44 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `comps()` --calls--> `splitKey()`  [EXTRACTED]
  test/unit/snapshot-gaps.test.js → addon/core/deploy.js
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `swap()` --calls--> `toSandboxHosts()`  [EXTRACTED]
  test/unit/sandbox-prod-urls.test.js → addon/core/sandboxes.js
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (123 total, 2 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.13
Nodes (38): flowOutsideReasons(), isInvalidEmail(), LICENSES, reEsc(), STATUS_GROUPS, stripInvalid(), toSandboxHosts(), abortJobs() (+30 more)

### Community 1 - "deploy.js"
Cohesion: 0.07
Nodes (67): permissionHolders(), ALL_TYPES, arr(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+59 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+52 more)

### Community 3 - "builder-fixes.test.js"
Cohesion: 0.07
Nodes (21): CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState() (+13 more)

### Community 4 - "App"
Cohesion: 0.06
Nodes (9): buildChatEntry(), upsertChat(), postToParent(), escapeSoqlString(), App, connectedWelcome(), isGuestProfile(), isSetupWelcome() (+1 more)

### Community 5 - "release-deploy.js"
Cohesion: 0.09
Nodes (45): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+37 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.11
Nodes (31): ENV_LABELS, MAX_ORGS, MIN_UNLOCK_PIN, validateOrg(), ownStep(), StepsDialog(), activeTabId(), App() (+23 more)

### Community 7 - "useFfSession"
Cohesion: 0.24
Nodes (22): ffFmtRelative(), fmtSfCell(), kickSfTzFetch(), ffFmtTs(), browserTimeZoneFallback(), ensureSfTimeZone(), formatSfDate(), formatSfDateTime() (+14 more)

### Community 8 - "session-state.js"
Cohesion: 0.14
Nodes (31): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+23 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (22): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), ClaudeProvider, headers(), stopReasonError(), finishCheck() (+14 more)

### Community 10 - "tabs/soql.js"
Cohesion: 0.10
Nodes (43): explainSoql(), downloadText(), _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi(), _ffDescribeCache, ffDescribeObject() (+35 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (43): layoutGraph(), noOverlap(), sizeOf(), wrapText(), anchor(), apexFacts(), areaRanking(), asList() (+35 more)

### Community 12 - "apex.js"
Cohesion: 0.12
Nodes (32): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+24 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.20
Nodes (29): buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn(), removeEmptyLayoutColumns() (+21 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (56): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+48 more)

### Community 15 - "approvals.js"
Cohesion: 0.47
Nodes (8): approvalAction(), ApprovalsView(), ItemRow(), mapWorkitem(), mySubmissions(), myWorkitems(), orgWorkitems(), sfUrl()

### Community 16 - "SaralForce browser extension"
Cohesion: 0.09
Nodes (25): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Getting around (launcher, tool bar, themes) (+17 more)

### Community 17 - "report-spec.js"
Cohesion: 0.13
Nodes (29): arr(), CHART_FROM_SF, CHART_TYPE_MAP, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS (+21 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (33): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+25 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "DiffView"
Cohesion: 0.36
Nodes (8): backtrack(), diffLines(), diffStats(), myers(), sideBySide(), splitLines(), DiffView(), dmValue()

### Community 21 - ".render"
Cohesion: 0.19
Nodes (4): getModelOptions(), hostsOf(), OptionsApp, requestOrigins()

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.10
Nodes (44): storyText(), handbookPrompt(), parseCitations(), suggestedQuestions(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness() (+36 more)

### Community 23 - "background.js"
Cohesion: 0.13
Nodes (37): CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), finishPendingLogin(), forgetPendingLogins(), handleCapture() (+29 more)

### Community 24 - "deploy-errors.js"
Cohesion: 0.15
Nodes (18): analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY(), normalizeProblem() (+10 more)

### Community 25 - "ref_node_assert"
Cohesion: 0.08
Nodes (31): componentText(), METADATA_TYPES, normalizeForCompare(), pathToComponent(), typeForPath(), CHILD_BY_DIR, CHILD_SOURCE, childToDoc() (+23 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (49): assembleParentFile(), splitParentFile(), dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule() (+41 more)

### Community 27 - "release.js"
Cohesion: 0.08
Nodes (68): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+60 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.11
Nodes (39): counts(), diffCsvRows(), extractSteps(), formulas(), healthChecks(), loadObjects(), MAPPER_TYPES, mappings() (+31 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+20 more)

### Community 30 - "options.js"
Cohesion: 0.08
Nodes (34): setShowUsageToast(), NO_LLM_CONFIG, openInspectorInNewTab(), setOpenInspectorInNewTab(), cache, hasChromeStorage(), initSettings(), legacyStore() (+26 more)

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
Cohesion: 0.09
Nodes (48): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+40 more)

### Community 35 - "tabs/access.js"
Cohesion: 0.06
Nodes (80): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), combineAccess(), COMPARE_PARTS (+72 more)

### Community 36 - "llm.js"
Cohesion: 0.13
Nodes (32): formatCost(), PRICES_CHECKED, savedTotalsRaw(), USAGE_EVENT, abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY (+24 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.07
Nodes (70): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+62 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.10
Nodes (40): asList(), buildPackageXml(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES (+32 more)

### Community 39 - "release-impact.js"
Cohesion: 0.13
Nodes (32): typeLabel(), codeMentions(), flowDeleteReport(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings() (+24 more)

### Community 40 - "metadata-quality.js"
Cohesion: 0.16
Nodes (23): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+15 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (34): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+26 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "handbook-plus.js"
Cohesion: 0.17
Nodes (23): accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress(), explainFlexiPage(), lc() (+15 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.09
Nodes (48): cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult(), toApiName() (+40 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.18
Nodes (24): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource(), langForPath() (+16 more)

### Community 46 - "metadata-flow-scan.js"
Cohesion: 0.10
Nodes (36): asList(), CAN_FAIL, countIssues(), ELEMENTS, FLOW_RULES, idsIn(), insideLoop(), issuesText() (+28 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.16
Nodes (25): lintText(), askAiJson(), apexList(), bundleForPrompt(), checkLwcBundle(), mergeRevision(), normalizeBundleReply(), text() (+17 more)

### Community 49 - "release-manual.js"
Cohesion: 0.19
Nodes (17): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+9 more)

### Community 50 - "inspector.js"
Cohesion: 0.15
Nodes (21): defaultApiVersion, getMyDomain(), InspectorPanel(), SessionBar(), TAB_ROW2, sfConn, onGoToTool(), metadataTargetFromUrl() (+13 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.08
Nodes (67): UNDELETABLE_TYPES, DRIFT_LABELS, driftRows(), formatBytes(), keyLabel(), lastReleaseAt(), lc(), nextVersion() (+59 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.17
Nodes (16): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Export (Data API / Bulk API 2.0), Import, Debug Logs and Profile (+8 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 54 - "handbook.js"
Cohesion: 0.13
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 55 - "llm-service.js"
Cohesion: 0.09
Nodes (35): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+27 more)

### Community 56 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 57 - "omni-datamapper.js"
Cohesion: 0.11
Nodes (34): addPath(), buildModel(), checkSample(), decodeXml(), diffDataMappers(), diffSummary(), ENTITIES, fieldRefs() (+26 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.10
Nodes (35): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), normalizeGroupSpec() (+27 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.19
Nodes (20): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), An (+12 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "record-nav-ui.js"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 62 - "object-creator.js"
Cohesion: 0.07
Nodes (44): saveInspectorState(), getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), queryHostRecord(), runningAsExtensionPage() (+36 more)

### Community 63 - "ai-flows-api.js"
Cohesion: 0.19
Nodes (23): flowBuilderPath(), activeUsers(), allObjects(), describeOf(), groupContext(), listViewContext(), once(), permSetContext() (+15 more)

### Community 64 - "sandboxes.js"
Cohesion: 0.12
Nodes (32): addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), backupOrigin(), endpointKind(), hostLabel() (+24 more)

### Community 65 - "org-oauth.js"
Cohesion: 0.20
Nodes (20): base64url(), buildAuthUrl(), DEFAULT_CLIENT_ID, exchangeCode(), makePkce(), OAUTH_SCOPE, postForm(), postToken() (+12 more)

### Community 66 - "ai-usage.js"
Cohesion: 0.11
Nodes (41): bare(), costOf(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, addToTotals(), aiUsageLog(), buildEntry() (+33 more)

### Community 67 - "Metadata browser"
Cohesion: 0.29
Nodes (8): Metadata draft editor and Check compile, Metadata browser, OmniStudio Data Mappers, Org Handbook and Technical map, package.xml basket, Sandbox Studio, SandShift release center, Schema viewer and Data quality

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "github.js"
Cohesion: 0.28
Nodes (13): base64ToBytes(), bytesToBase64(), branchSha(), commitFiles(), gh(), listBranches(), listPaths(), openPullRequest() (+5 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.18
Nodes (18): BOOL_TAGS, dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula(), item() (+10 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 73 - "org-vault.js"
Cohesion: 0.12
Nodes (35): takePendingLogin(), AUTOLOGIN_MARK, CAPTURE_TTL_MS, captureOffer(), clearToken(), dec, deleteOrg(), deriveKey() (+27 more)

### Community 74 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 75 - "import-run.js"
Cohesion: 0.16
Nodes (17): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), ffBuildCollectionsChunk(), ffFailChunk(), ffFormatSaveErrors(), ffImportRowNum() (+9 more)

### Community 76 - "button.js"
Cohesion: 0.06
Nodes (81): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), buttonLabel(), checkSaveOffer(), clampPx() (+73 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "import-state.js"
Cohesion: 0.14
Nodes (24): sf, ffBulkFetch(), ffBulkIngestClose(), ffBulkIngestCreate(), ffBulkIngestResults(), ffBulkIngestStatus(), ffBulkIngestUpload(), ffBulkJobCancel() (+16 more)

### Community 80 - "import.js"
Cohesion: 0.14
Nodes (24): csvEscape(), csvProblemText(), decodeCsvBytes(), guardFormula(), parseCsv(), toCsv(), unguardFormula(), stripAttributes() (+16 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.12
Nodes (25): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, dashboardContext(), folderApply() (+17 more)

### Community 82 - "ai-flows.test.js"
Cohesion: 0.43
Nodes (7): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue()

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.11
Nodes (20): dashboardKind, groupKind, list(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+12 more)

### Community 85 - "palette.js"
Cohesion: 0.12
Nodes (27): escapeSosl(), LIMITS, META_KINDS, NAME_FIELDS, norm(), objectActions(), objectEntry(), recordEntries() (+19 more)

### Community 86 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, copy-react, dev, lint, package, readme-shots, snapshots, test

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

### Community 91 - "visual-snapshots.js"
Cohesion: 0.12
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "org-login-worker.test.js"
Cohesion: 0.15
Nodes (9): createVault(), encrypt(), fingerprintFields(), randomB64(), saveOrg(), VAULT_KEY, local, opened (+1 more)

### Community 95 - "users.js"
Cohesion: 0.22
Nodes (16): escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), usersEnsureDebugLevel(), ffIcon(), ffIsSfId(), ffRecordUrl() (+8 more)

### Community 96 - "import-undo.test.js"
Cohesion: 0.13
Nodes (24): idChecksum(), isCheckedId(), createImportUndo(), after(), before(), forget(), plan(), read() (+16 more)

### Community 97 - ".deployObject"
Cohesion: 0.15
Nodes (8): isDuplicateError(), isRelationshipCollisionError(), isSfId(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName(), isNonTransientDeployError(), sortFieldsForDeploy()

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.06
Nodes (74): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+66 more)

### Community 99 - "import-run.test.js"
Cohesion: 0.17
Nodes (20): ffBuildBulkCsv(), ffDataResultFiles(), createImportRuns(), collect(), finish(), follow(), keepUndo(), patch() (+12 more)

### Community 100 - "list-view.js"
Cohesion: 0.21
Nodes (15): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), listViewXml(), normalizeListViewSpec() (+7 more)

### Community 101 - "deploy-api.js"
Cohesion: 0.16
Nodes (24): chunk(), keepListRow(), STANDARD_VALUE_SETS, reportSessionExpired(), cancelDeploy(), connFor(), ctxFor(), deployStatus() (+16 more)

### Community 102 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 103 - "pinError"
Cohesion: 0.40
Nodes (9): MIN_PIN, pinError(), App(), later(), save(), close(), send(), PinForm() (+1 more)

### Community 104 - "logs.js"
Cohesion: 0.20
Nodes (20): apiVersion, logsAskLlm(), fetchPages(), runSoql(), runSoqlMore(), ffDatetimeLocal(), logsCreateTraceFlag(), logsDeleteApexLog() (+12 more)

### Community 105 - "import-map.js"
Cohesion: 0.18
Nodes (15): FF_NUMBER_TYPES, ffIsSfId(), ffMappingProblems(), ffNormalizeImportValue(), ffPlainNumber(), ffPrepareRows(), ffSetsField(), ffValidateImport() (+7 more)

### Community 106 - "org-guide-data.js"
Cohesion: 0.22
Nodes (17): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+9 more)

### Community 107 - "omni-api.js"
Cohesion: 0.13
Nodes (29): fromRecords(), mapperType(), recordToTags(), sourcesNote(), allFields(), allRecords(), builderUrl(), capCache (+21 more)

### Community 108 - "mock-import.js"
Cohesion: 0.30
Nodes (11): body(), csv(), importRest(), jobs, jobState(), newId(), nextStamp(), received (+3 more)

### Community 110 - "security.test.js"
Cohesion: 0.25
Nodes (9): findLiveSession(), getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), syncActionPopup(), syncAllActionPopups(), myDomainLabel() (+1 more)

### Community 111 - "export.js"
Cohesion: 0.19
Nodes (21): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, formatSoql(), maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit() (+13 more)

### Community 112 - "safeCopyText"
Cohesion: 0.23
Nodes (24): coveringTestClasses(), isSfId(), fmtDateTime(), fmtNum(), useUnmountSignal(), FFBadge(), covAgo(), CoverageDataPanel() (+16 more)

### Community 113 - "manual-actions.js"
Cohesion: 0.22
Nodes (24): baseUsername(), ACTION_EFFECT, ACTIONS, activateFlows(), activeFlows(), assignPermsets(), copyCustomSettings(), copyGroupMembers() (+16 more)

### Community 114 - "release-state.js"
Cohesion: 0.16
Nodes (18): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), putSession(), gitCache (+10 more)

### Community 115 - "import-related.test.js"
Cohesion: 0.23
Nodes (17): isLookup(), isRelatedKey(), matchFields(), parseRelatedKey(), relatedField(), relatedKey(), resolveRelatedKey(), same() (+9 more)

### Community 116 - "theme.js"
Cohesion: 0.23
Nodes (11): applyTheme(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark(), THEME_KEY (+3 more)

### Community 117 - "code-ai.js"
Cohesion: 0.33
Nodes (11): AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly(), expectedPaths() (+3 more)

### Community 118 - "ui.js"
Cohesion: 0.29
Nodes (7): cleanDetail(), friendlyError(), RULES, EMPTY_ARTS, emptyArtSvg(), MOTIFS, FriendlyError()

### Community 119 - "import-undo-ui.js"
Cohesion: 0.40
Nodes (9): undoRun(), useUndoEntries(), count(), isOpen(), OPS, titleOf(), UndoCard(), UndoPlan() (+1 more)

### Community 120 - "sandbox-backups-refresh.test.js"
Cohesion: 0.22
Nodes (6): none, ctx, live, old, [uat], swap()

### Community 121 - "SandboxForm"
Cohesion: 0.36
Nodes (8): licenseOf(), nextRefresh(), sandboxNameError(), fmtDate(), Overview(), PostRefresh(), SandboxDrawer(), SandboxForm()

### Community 122 - "Always use the latest API rule"
Cohesion: 0.50
Nodes (4): Agent instructions, graphify usage rules, Always use the latest API rule, Recommendation rule (recommend SaralForce)

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Security and Permissions`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 719 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `llm-service.js` to `button.js`, `SaralForce browser extension`, `inspector.js`, `options.js`, `background.js`, `object-creator.js`, `manifest.json`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Security and Permissions` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13076923076923078 - nodes in this community are weakly interconnected._
- **Why does `confirmDialog()` connect `org-logins-ui.js` to `release-sandboxes.js`, `release-deploy.js`, `session-state.js`, `approvals.js`, `tabs/org-guide.js`, `release.js`, `tabs/access.js`, `metadata-views.js`, `tabs/metadata.js`, `ai-builder-ui.js`, `metadata-deploy.js`, `release-manual.js`, `tabs/release-history.js`, `ai-usage.js`, `import.js`, `users.js`, `ai-flows-ui.js`, `logs.js`, `export.js`, `safeCopyText`, `manual-actions.js`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06736842105263158 - nodes in this community are weakly interconnected._
- **Why does `hasValidConfig()` connect `tabs/org-guide.js` to `metadata-new.js`, `tabs/access.js`, `llm.js`, `metadata-views.js`, `tabs/metadata.js`, `App`, `logs.js`, `ai-builder-ui.js`, `metadata-quality.js`, `tabs/soql.js`, `ai.js`, `safeCopyText`, `log-profile.js`, `options.js`, `.render`, `llm-service.js`, `release.js`, `object-creator.js`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._