# Graph Report - sf-object-creator  (2026-11-26)

## Corpus Check
- 250 files · ~377,924 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 4, (none) 3, .csv 1)

## Summary
- 2782 nodes · 9232 edges · 100 communities (99 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 396 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1077df3d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- object-creator.js
- App
- release.js
- omni-datamapper.test.js
- records.js
- import.js
- llm-stream.test.js
- export.js
- core/org-guide.js
- metadata-views.js
- metadata-soap.js
- dev-server.js
- release-deploy.js
- SaralForce browser extension
- llm-service.js
- tour-runner.js
- log-profile.js
- flow-story.js
- logs.js
- tabs/org-guide.js
- inspector.js
- queryAll
- options.js
- mock-release.js
- release-impact.js
- omni-datamapper.js
- metadata-xml.js
- ai.js
- manifest.json
- release-manual.js
- metadata-new.js
- object-builder-rules.js
- core/access.js
- builder-fixes.test.js
- handbook-plus.js
- tabs/metadata.js
- sharing-compare.js
- access-data.js
- omnistudio.js
- soql-complete.js
- ai-usage.js
- metadata-deploy.js
- metadata-save.js
- useFfSession
- package.json
- deploy-api.js
- format.js
- metadata-templates.js
- tabs/release-history.js
- docs/FEATURES.md
- ref_node_assert
- record-nav-ui.js
- button.js
- apex.js
- metadata-quality.js
- deploy-errors.js
- handbook-export.js
- omni-api.js
- api.js
- core/metadata.js
- release-state.js
- plan-editor-ui.js
- OptionsApp
- ai-fallback.test.js
- release-core.test.js
- visual-snapshots.js
- .deployObject
- mock-omni.js
- readme-screenshots.js
- with
- background.js
- package.js
- Verified bugs in v1.6.0
- inspector-panel.js
- ref_node_assert
- SaralForce Privacy Policy
- releaseSoap
- code-outline.js
- bulk-api.js
- github-settings.js
- mock-sandboxes.js
- sf-client.js
- api
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- theme.js
- org-guide-data.js
- XML
- dependencies
- sessionError
- core/soql.js
- ui.js
- approvals.js
- ffIsSfId
- message-focus.js

## God Nodes (most connected - your core abstractions)
1. `App` - 97 edges
2. `DeployView()` - 69 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 55 edges
5. `escapeSoqlString()` - 50 edges
6. `safeCopyText()` - 49 edges
7. `queryAll()` - 45 edges
8. `downloadText()` - 44 edges
9. `hasValidConfig()` - 41 edges
10. `confirmDialog()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `applyZip()` --calls--> `parsePackageXml()`  [EXTRACTED]
  scripts/mock-release.js → addon/core/deploy.js
- `releaseSoap()` --calls--> `parsePackageXml()`  [EXTRACTED]
  scripts/mock-release.js → addon/core/deploy.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (100 total, 1 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (97): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+89 more)

### Community 1 - "deploy.js"
Cohesion: 0.06
Nodes (55): ALL_TYPES, arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+47 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+52 more)

### Community 3 - "object-creator.js"
Cohesion: 0.07
Nodes (40): getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord(), runningAsExtensionPage() (+32 more)

### Community 4 - "App"
Cohesion: 0.07
Nodes (3): escapeSoqlString(), App, isGuestProfile()

### Community 5 - "release.js"
Cohesion: 0.08
Nodes (76): permissionHolders(), AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes() (+68 more)

### Community 6 - "omni-datamapper.test.js"
Cohesion: 0.20
Nodes (13): decodeXml(), flatFields(), mappings(), orderNote(), parseDataMapper(), referencesTo(), MappingTable(), dataMapperDiff() (+5 more)

### Community 7 - "records.js"
Cohesion: 0.14
Nodes (28): _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi(), _ffDescribeCache, ffIsApiMissError(), recordsListObjects(), ffFmtRelative() (+20 more)

### Community 8 - "import.js"
Cohesion: 0.16
Nodes (23): csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv(), toCsv(), FF_NUMBER_TYPES, ffBuildBulkCsv(), ffBuildCollectionsChunk() (+15 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (20): usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError(), finishCheck(), GEMINI_DEFAULT_MODEL, GeminiProvider (+12 more)

### Community 10 - "export.js"
Cohesion: 0.15
Nodes (29): formatSoql(), explainSoql(), columnsOf(), downloadText(), flattenRecord(), stripAttributes(), toolingListObjects(), APEX_KEYWORDS (+21 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (43): layoutGraph(), noOverlap(), sizeOf(), wrapText(), anchor(), apexFacts(), areaRanking(), asList() (+35 more)

### Community 12 - "metadata-views.js"
Cohesion: 0.20
Nodes (29): apexHighlight(), queryAll(), fileIcon(), fileLabel(), treeFileLabel(), ALL_EVENTS, ApexView(), AURA_EXT (+21 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.20
Nodes (29): buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn(), removeEmptyLayoutColumns() (+21 more)

### Community 14 - "dev-server.js"
Cohesion: 0.06
Nodes (43): accountHistory, accounts, addonDir, apexClasses, appliedTabs, contacts, coverage, describes (+35 more)

### Community 15 - "release-deploy.js"
Cohesion: 0.09
Nodes (49): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+41 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.09
Nodes (25): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Getting around (launcher, tool bar, themes) (+17 more)

### Community 17 - "llm-service.js"
Cohesion: 0.09
Nodes (40): setShowUsageToast(), abortError(), askAi(), isAiConfigured(), explainDeployFailures(), CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins() (+32 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.12
Nodes (33): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+25 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "flow-story.js"
Cohesion: 0.13
Nodes (37): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+29 more)

### Community 21 - "logs.js"
Cohesion: 0.21
Nodes (19): apiVersion, parseApexLog(), usersEnsureDebugLevel(), runSoql(), ffDatetimeLocal(), logsCreateTraceFlag(), logsDeleteApexLog(), logsDeleteTraceFlag() (+11 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.10
Nodes (44): An, handbookPrompt(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness(), orgGuideEli5(), forgetBook() (+36 more)

### Community 23 - "inspector.js"
Cohesion: 0.16
Nodes (16): defaultApiVersion, getMyDomain(), sf, startSalesforceLogin(), Constants, getBrowserType(), getClientId(), getExtensionId() (+8 more)

### Community 24 - "queryAll"
Cohesion: 0.14
Nodes (29): escapeSoqlLike(), abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll() (+21 more)

### Community 25 - "options.js"
Cohesion: 0.17
Nodes (18): excerptLog(), NO_LLM_CONFIG, openInspectorInNewTab(), setOpenInspectorInNewTab(), cache, getSetting(), hasChromeStorage(), initSettings() (+10 more)

### Community 26 - "mock-release.js"
Cohesion: 0.10
Nodes (33): applyZip(), baseObject(), comp(), critRule(), deploys, DESCRIBE, field(), fp() (+25 more)

### Community 27 - "release-impact.js"
Cohesion: 0.12
Nodes (33): typeLabel(), codeMentions(), flowDeleteReport(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings() (+25 more)

### Community 28 - "omni-datamapper.js"
Cohesion: 0.13
Nodes (26): addPath(), buildModel(), checkSample(), diffDataMappers(), diffSummary(), ENTITIES, filterText(), fromRecords() (+18 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.16
Nodes (27): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+19 more)

### Community 30 - "ai.js"
Cohesion: 0.13
Nodes (37): AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly(), expectedPaths() (+29 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (33): action, default_icon, default_title, background, service_worker, type, commands, open-object-creator (+25 more)

### Community 32 - "release-manual.js"
Cohesion: 0.23
Nodes (14): detectSteps(), mergeRunbook(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt(), stepsFromAi() (+6 more)

### Community 33 - "metadata-new.js"
Cohesion: 0.08
Nodes (33): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), CMDT_FIELD_TYPES, AURA_INTERFACES, AURA_TEMPLATES (+25 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.13
Nodes (31): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, findBalancedEnd(), firstObjectIn(), FORMULA_WORDS, formulaUnknownFields() (+23 more)

### Community 35 - "core/access.js"
Cohesion: 0.08
Nodes (54): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+46 more)

### Community 36 - "builder-fixes.test.js"
Cohesion: 0.07
Nodes (23): buildChatEntry(), CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState() (+15 more)

### Community 37 - "handbook-plus.js"
Cohesion: 0.16
Nodes (25): accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress(), explainFlexiPage(), lc() (+17 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.11
Nodes (30): EDITABLE_KINDS, erLayout(), relationshipsFromDescribe(), explainMetadata(), listCmdtTypes(), ffGetObjects(), ComponentDetail(), ErDiagram() (+22 more)

### Community 39 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 40 - "access-data.js"
Cohesion: 0.17
Nodes (26): combineAccess(), permSetDisplayName(), soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames(), loadPermSetList() (+18 more)

### Community 41 - "omnistudio.js"
Cohesion: 0.17
Nodes (24): counts(), diffCsvRows(), extractSteps(), formulas(), healthChecks(), loadObjects(), summary(), omniCapability() (+16 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "ai-usage.js"
Cohesion: 0.15
Nodes (28): addToTotals(), aiUsageLog(), buildEntry(), clearAiUsageLog(), dayKey(), emit(), estimateTokens(), fmt() (+20 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.10
Nodes (45): lintText(), cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+37 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.19
Nodes (23): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), editDraftFromSource(), langForPath(), newApexClasses() (+15 more)

### Community 46 - "useFfSession"
Cohesion: 0.32
Nodes (16): logsAskLlm(), fmtNum(), useSfTimeZoneTick(), ApexJobsCard(), AuditCard(), fmtStorage(), isSfIdLike(), LoginHistoryCard() (+8 more)

### Community 47 - "package.json"
Cohesion: 0.10
Nodes (23): description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0, pixelmatch@^6.0.0, playwright-core@^1.64.1, pngjs@^7.0.0 (+15 more)

### Community 48 - "deploy-api.js"
Cohesion: 0.16
Nodes (26): chunk(), keepListRow(), reportSessionExpired(), cancelDeploy(), connFor(), ctxFor(), currentOrgConn(), deployStatus() (+18 more)

### Community 49 - "format.js"
Cohesion: 0.24
Nodes (23): fmtDateTime(), fmtSfCell(), kickSfTzFetch(), ffFmtTs(), ffAgo(), browserTimeZoneFallback(), ensureSfTimeZone(), formatSfDate() (+15 more)

### Community 50 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.11
Nodes (57): classifyComponents(), compareCounts(), componentsFromZip(), componentText(), membersFromKeys(), mergeZipFiles(), presetTypes(), formatBytes() (+49 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "ref_node_assert"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 54 - "record-nav-ui.js"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 55 - "button.js"
Cohesion: 0.11
Nodes (42): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), clampPx(), closeSidebar(), closeUserPopup() (+34 more)

### Community 56 - "apex.js"
Cohesion: 0.13
Nodes (30): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+22 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.16
Nodes (23): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+15 more)

### Community 58 - "deploy-errors.js"
Cohesion: 0.13
Nodes (22): compKey(), dependencyGaps(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX() (+14 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "omni-api.js"
Cohesion: 0.15
Nodes (17): togglePackageMember(), fieldRefs(), searchDataMappers(), capCache, dataMapperFromText(), getAllDataMappers(), getDataMapper(), listCache (+9 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "core/metadata.js"
Cohesion: 0.26
Nodes (13): asList(), conditionText(), elementDetails(), elementNext(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps(), flowValue() (+5 more)

### Community 63 - "release-state.js"
Cohesion: 0.18
Nodes (16): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), putSession(), gitCache (+8 more)

### Community 64 - "plan-editor-ui.js"
Cohesion: 0.20
Nodes (18): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+10 more)

### Community 65 - "OptionsApp"
Cohesion: 0.19
Nodes (6): getCelebrateVariant(), getModelOptions(), setCelebrateVariant(), hostsOf(), OptionsApp, requestOrigins()

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.17
Nodes (13): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+5 more)

### Community 67 - "release-core.test.js"
Cohesion: 0.10
Nodes (36): mergeParentXml(), normalizeForCompare(), profileEntryKey(), backtrack(), diffLines(), diffStats(), myers(), sideBySide() (+28 more)

### Community 68 - "visual-snapshots.js"
Cohesion: 0.12
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 69 - ".deployObject"
Cohesion: 0.18
Nodes (5): isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName()

### Community 70 - "mock-omni.js"
Cohesion: 0.22
Nodes (16): BOOL_TAGS, dataMapperFiles(), dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula() (+8 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.19
Nodes (17): click(), clickable(), first(), FROZEN_TIME, main(), metadataItem(), newPage(), outDir (+9 more)

### Community 72 - "with"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 73 - "background.js"
Cohesion: 0.22
Nodes (7): getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), SESSION_COOKIE_DOMAINS, myDomainLabel(), sameOrgDomain()

### Community 74 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "inspector-panel.js"
Cohesion: 0.17
Nodes (18): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, sfConn, metadataTargetFromUrl(), FF_TRIM_KEYS, ffAtLeast() (+10 more)

### Community 77 - "ref_node_assert"
Cohesion: 0.16
Nodes (10): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), FF_CRC_TABLE, ffCrc32(), ffXmlEscape(), ffZipStore() (+2 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "releaseSoap"
Cohesion: 0.20
Nodes (12): mockMetadataSoap(), deployResultXml(), describeXml(), env(), listRows(), mockCompile(), mockParent(), objectXml() (+4 more)

### Community 80 - "code-outline.js"
Cohesion: 0.23
Nodes (18): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+10 more)

### Community 81 - "bulk-api.js"
Cohesion: 0.27
Nodes (16): ffBulkFetch(), ffBulkIngestClose(), ffBulkIngestCreate(), ffBulkIngestResults(), ffBulkIngestStatus(), ffBulkIngestUpload(), ffBulkJobCancel(), ffBulkPoll() (+8 more)

### Community 82 - "github-settings.js"
Cohesion: 0.53
Nodes (5): GITHUB_ORIGIN, saveGithubConfig(), testGithub(), GitHubCard(), requestAccess()

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 85 - "api"
Cohesion: 0.28
Nodes (9): api(), dynamicTable(), field(), limitsBody(), mockExecuteAnonymous(), soapUserInfo(), soqlPage(), soqlResult() (+1 more)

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

### Community 90 - "theme.js"
Cohesion: 0.18
Nodes (13): applyTheme(), getThemePreference(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark() (+5 more)

### Community 91 - "org-guide-data.js"
Cohesion: 0.33
Nodes (12): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+4 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "dependencies"
Cohesion: 0.40
Nodes (5): dependencies, react@^18.2.0, react-dom@^18.2.0, react, react-dom

### Community 95 - "core/soql.js"
Cohesion: 0.33
Nodes (9): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit(), fetchPages() (+1 more)

### Community 96 - "ui.js"
Cohesion: 0.29
Nodes (7): cleanDetail(), friendlyError(), RULES, EMPTY_ARTS, emptyArtSvg(), MOTIFS, FriendlyError()

### Community 97 - "approvals.js"
Cohesion: 0.47
Nodes (8): approvalAction(), ApprovalsView(), ItemRow(), mapWorkitem(), mySubmissions(), myWorkitems(), orgWorkitems(), sfUrl()

### Community 98 - "ffIsSfId"
Cohesion: 0.73
Nodes (4): ffIsSfId(), ffRecordUrl(), openRecordInSf(), ResultTable()

### Community 99 - "message-focus.js"
Cohesion: 0.47
Nodes (5): installMessageFocus(), isInView(), MESSAGE_SELECTOR, PROGRESS_SELECTOR, scrollParents()

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 532 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `object-creator.js` to `ai-fallback.test.js`, `background.js`, `inspector-panel.js`, `SaralForce browser extension`, `llm-service.js`, `button.js`, `inspector.js`, `manifest.json`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.059932785660941 - nodes in this community are weakly interconnected._
- **Why does `hasValidConfig()` connect `llm-service.js` to `metadata-new.js`, `OptionsApp`, `core/access.js`, `object-creator.js`, `release.js`, `tabs/metadata.js`, `App`, `export.js`, `metadata-views.js`, `useFfSession`, `log-profile.js`, `flow-story.js`, `logs.js`, `tabs/org-guide.js`, `queryAll`, `metadata-quality.js`, `theme.js`, `options.js`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05704365079365079 - nodes in this community are weakly interconnected._
- **Why does `safeCopyText()` connect `useFfSession` to `release-sandboxes.js`, `app-tabs.js`, `object-creator.js`, `App`, `import.js`, `export.js`, `logs.js`, `tabs/org-guide.js`, `inspector.js`, `queryAll`, `object-builder-rules.js`, `core/access.js`, `tabs/metadata.js`, `omnistudio.js`, `ai-usage.js`, `metadata-deploy.js`, `apex.js`, `metadata-quality.js`, `api.js`, `inspector-panel.js`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._