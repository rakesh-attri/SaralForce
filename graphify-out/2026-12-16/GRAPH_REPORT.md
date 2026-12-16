# Graph Report - sf-object-creator  (2026-12-16)

## Corpus Check
- 293 files · ~445,905 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 4, (none) 3, .csv 1)

## Summary
- 3283 nodes · 10707 edges · 107 communities (106 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 477 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8c84c5a3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- object-creator.js
- App
- release-deploy.js
- release-ui.js
- useFfSession
- import.js
- llm-stream.test.js
- records.js
- core/org-guide.js
- apex.js
- metadata-soap.js
- dev-server.js
- confirmDialog
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- flow-story.js
- llm-service.js
- tabs/org-guide.js
- ai-builder.test.js
- ai-flows-ui.js
- llm.js
- mock-release.js
- release-impact.js
- omnistudio.js
- metadata-xml.js
- ai-usage.js
- manifest.json
- splitKey
- metadata-templates.js
- object-builder-rules.js
- omni-api.js
- builder-fixes.test.js
- metadata-views.js
- tabs/metadata.js
- access-data.js
- source-format.js
- ai-builder-ui.js
- soql-complete.js
- handbook-plus.js
- metadata-deploy.js
- metadata-save.js
- metadata-templates.js
- package.json
- ai.js
- tabs/access.js
- core/soql.js
- release-store.js
- docs/FEATURES.md
- cmdt-data.js
- omni-datamapper.js
- openSidebar
- .deployObject
- metadata-quality.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- api.js
- OptionsApp
- inspector-panel.js
- spec.js
- core/access.js
- ai-fallback.test.js
- github.js
- package.js
- queryAll
- mock-omni.js
- readme-screenshots.js
- with
- background.js
- plan-editor-ui.js
- Verified bugs in v1.6.0
- runApiNamesToggle
- showcase.js
- SaralForce Privacy Policy
- sf-client.js
- inspector.js
- analytics-api.js
- list-view.js
- mock-sandboxes.js
- index.js
- ai-flows.test.js
- scripts
- copy-react.cjs
- mock-github.js
- api
- mock-flows.js
- visual-snapshots.js
- XML
- theme.js
- sessionError
- logs.js
- dashboard.js
- release-state.js
- org-guide-data.js
- mockLlm
- decompile.js
- compile.js
- ai-flows-api.js
- flow-xml.js
- apex-lint.js
- omni-datamapper.test.js
- extractSteps

## God Nodes (most connected - your core abstractions)
1. `App` - 98 edges
2. `DeployView()` - 69 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 55 edges
5. `escapeSoqlString()` - 50 edges
6. `safeCopyText()` - 49 edges
7. `confirmDialog()` - 47 edges
8. `queryAll()` - 45 edges
9. `downloadText()` - 44 edges
10. `bytesToText()` - 42 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `applyZip()` --calls--> `pathToComponent()`  [EXTRACTED]
  scripts/mock-release.js → addon/core/deploy.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (107 total, 1 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (100): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+92 more)

### Community 1 - "deploy.js"
Cohesion: 0.06
Nodes (69): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+61 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+52 more)

### Community 3 - "object-creator.js"
Cohesion: 0.06
Nodes (46): saveInspectorState(), getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord() (+38 more)

### Community 4 - "App"
Cohesion: 0.08
Nodes (3): buildChatEntry(), upsertChat(), App

### Community 5 - "release-deploy.js"
Cohesion: 0.05
Nodes (81): allowedTestLevels(), chunk(), defaultTestLevel(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText() (+73 more)

### Community 6 - "release-ui.js"
Cohesion: 0.12
Nodes (26): TYPE_PRESETS, backtrack(), diffLines(), diffStats(), myers(), sideBySide(), splitLines(), AiAnswer() (+18 more)

### Community 7 - "useFfSession"
Cohesion: 0.16
Nodes (37): fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), ffFmtTs(), ApexJobsCard(), AuditCard(), ffAgo() (+29 more)

### Community 8 - "import.js"
Cohesion: 0.09
Nodes (58): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv() (+50 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "records.js"
Cohesion: 0.08
Nodes (50): cleanDetail(), friendlyError(), RULES, suggestSoqlFix(), _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi() (+42 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (42): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+34 more)

### Community 12 - "apex.js"
Cohesion: 0.10
Nodes (35): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+27 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.17
Nodes (32): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+24 more)

### Community 14 - "dev-server.js"
Cohesion: 0.06
Nodes (33): accountHistory, accounts, addonDir, apexClasses, appliedTabs, contacts, coverage, describes (+25 more)

### Community 15 - "confirmDialog"
Cohesion: 0.10
Nodes (43): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+35 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.09
Nodes (25): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Getting around (launcher, tool bar, themes) (+17 more)

### Community 17 - "report-spec.js"
Cohesion: 0.16
Nodes (25): reportKind, arr(), CHART_FROM_SF, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS (+17 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "flow-story.js"
Cohesion: 0.14
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 21 - "llm-service.js"
Cohesion: 0.09
Nodes (39): CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl(), ensureProviderAccess(), FIXED_PROVIDER_ORIGINS, getCachedModels() (+31 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.09
Nodes (46): FLOW_KIND_LABEL, handbookPrompt(), checklistProgress(), businessPrompt(), askOrg(), orgGuideBusiness(), orgGuideEli5(), forgetBook() (+38 more)

### Community 23 - "ai-builder.test.js"
Cohesion: 0.11
Nodes (30): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+22 more)

### Community 24 - "ai-flows-ui.js"
Cohesion: 0.21
Nodes (20): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+12 more)

### Community 25 - "llm.js"
Cohesion: 0.10
Nodes (36): setShowUsageToast(), abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean() (+28 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (47): assembleParentFile(), splitParentFile(), dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule() (+39 more)

### Community 27 - "release-impact.js"
Cohesion: 0.12
Nodes (32): typeLabel(), codeMentions(), flowDeleteReport(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings() (+24 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.12
Nodes (32): diffCsvRows(), formulas(), mappings(), orderNote(), toCsv(), omniCapability(), procFiles(), usedBy() (+24 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.12
Nodes (26): matchProfileFullName(), buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+18 more)

### Community 30 - "ai-usage.js"
Cohesion: 0.10
Nodes (50): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+42 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (33): action, default_icon, default_title, background, service_worker, type, commands, open-object-creator (+25 more)

### Community 32 - "splitKey"
Cohesion: 0.14
Nodes (22): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), permissionHolders(), sizeProblems() (+14 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.09
Nodes (31): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), CMDT_FIELD_TYPES, AURA_INTERFACES, AURA_TEMPLATES (+23 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.13
Nodes (30): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, findBalancedEnd(), firstObjectIn(), FORMULA_WORDS, formulaUnknownFields() (+22 more)

### Community 35 - "omni-api.js"
Cohesion: 0.14
Nodes (27): fromRecords(), mapperType(), recordToTags(), sourcesNote(), allFields(), allRecords(), builderUrl(), capCache (+19 more)

### Community 36 - "builder-fixes.test.js"
Cohesion: 0.09
Nodes (18): CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState() (+10 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.12
Nodes (45): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+37 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.10
Nodes (41): emptyPackageXml(), asList(), buildPackageXml(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES (+33 more)

### Community 39 - "access-data.js"
Cohesion: 0.08
Nodes (49): combineAccess(), permSetDisplayName(), RISKY_PERMISSIONS, soqlIdList(), ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs() (+41 more)

### Community 40 - "source-format.js"
Cohesion: 0.11
Nodes (27): METADATA_TYPES, pathToComponent(), CHILD_BY_DIR, CHILD_SOURCE, childToDoc(), componentsFromSource(), docToChild(), FOLDER_SUFFIX (+19 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (35): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+27 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "handbook-plus.js"
Cohesion: 0.17
Nodes (24): storyText(), An, accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), explainFlexiPage() (+16 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.17
Nodes (23): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+15 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.18
Nodes (24): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource(), langForPath() (+16 more)

### Community 46 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.13
Nodes (35): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+27 more)

### Community 49 - "tabs/access.js"
Cohesion: 0.09
Nodes (74): mergeCompareData(), pickKey(), splitPick(), summarizeRiskyAccess(), allTypes(), mergeMembers(), riskyAssignments(), filterComboOptions() (+66 more)

### Community 50 - "core/soql.js"
Cohesion: 0.21
Nodes (13): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, formatSoql(), maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit() (+5 more)

### Community 51 - "release-store.js"
Cohesion: 0.09
Nodes (54): componentsFromZip(), bytesToText(), crc32(), CRC_TABLE, dec, deflateRaw(), enc, inflateRaw() (+46 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "cmdt-data.js"
Cohesion: 0.23
Nodes (21): cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult(), toApiName() (+13 more)

### Community 54 - "omni-datamapper.js"
Cohesion: 0.14
Nodes (23): buildModel(), checkSample(), diffDataMappers(), diffSummary(), ENTITIES, filterText(), HEADER, leafPaths() (+15 more)

### Community 55 - "openSidebar"
Cohesion: 0.36
Nodes (9): closeSidebar(), closeUserPopup(), fetchUserCard(), openSidebar(), openUserPopup(), outsideUserPopup(), paintUserChip(), toggleSidebar() (+1 more)

### Community 56 - ".deployObject"
Cohesion: 0.17
Nodes (7): isDuplicateError(), isRelationshipCollisionError(), PROFILE_ALIASES, relationshipCollisionName(), buildRecordTypeXml(), escapeSoqlString(), isGuestProfile()

### Community 57 - "metadata-quality.js"
Cohesion: 0.16
Nodes (23): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+15 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.10
Nodes (44): listViewXml(), coerceValue(), isSfId(), MAX_RECORDS, normalizeRecordSpec(), recordKind, activeUsers(), AI_BUILDER_API (+36 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.17
Nodes (22): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+14 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "OptionsApp"
Cohesion: 0.19
Nodes (4): getModelOptions(), hostsOf(), OptionsApp, requestOrigins()

### Community 63 - "inspector-panel.js"
Cohesion: 0.18
Nodes (16): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, metadataTargetFromUrl(), FF_TRIM_KEYS, ffApplyRestore(), ffAtLeast() (+8 more)

### Community 64 - "spec.js"
Cohesion: 0.17
Nodes (20): addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), ELEMENT_LABEL, FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "core/access.js"
Cohesion: 0.11
Nodes (31): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+23 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.18
Nodes (11): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+3 more)

### Community 67 - "github.js"
Cohesion: 0.17
Nodes (19): base64ToBytes(), bytesToBase64(), branchSha(), commitFiles(), gh(), GITHUB_ORIGIN, githubConfig(), listBranches() (+11 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "queryAll"
Cohesion: 0.20
Nodes (18): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+10 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.18
Nodes (18): BOOL_TAGS, dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula(), item() (+10 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 73 - "background.js"
Cohesion: 0.22
Nodes (7): getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), SESSION_COOKIE_DOMAINS, myDomainLabel(), sameOrgDomain()

### Community 74 - "plan-editor-ui.js"
Cohesion: 0.20
Nodes (18): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+10 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "runApiNamesToggle"
Cohesion: 0.13
Nodes (33): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), clampPx(), copyApiText(), copyTextPlain() (+25 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 80 - "inspector.js"
Cohesion: 0.16
Nodes (16): defaultApiVersion, getMyDomain(), sfConn, startSalesforceLogin(), Constants, getBrowserType(), getClientId(), getExtensionId() (+8 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.14
Nodes (21): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, dashboardContext(), folderApply() (+13 more)

### Community 82 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.12
Nodes (21): dashboardKind, groupKind, list(), normalizeGroupSpec(), str(), HANDOFF_KINDS, AREAS, KINDS (+13 more)

### Community 85 - "ai-flows.test.js"
Cohesion: 0.17
Nodes (14): chatSystem(), chatUser(), contextText(), parsePlan(), planSystem(), planUser(), SAMPLES, specSystem() (+6 more)

### Community 86 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, copy-react, dev, lint, package, readme-shots, snapshots, test

### Community 87 - "copy-react.cjs"
Cohesion: 0.25
Nodes (5): addonDir, files, fs, nodeModulesDir, path

### Community 88 - "mock-github.js"
Cohesion: 0.43
Nodes (5): githubState(), mockGithub(), resetGithub(), seed(), sha()

### Community 89 - "api"
Cohesion: 0.15
Nodes (16): api(), communityRest, dynamicTable(), field(), limitsBody(), mockExecuteAnonymous(), soapUserInfo(), soqlPage() (+8 more)

### Community 90 - "mock-flows.js"
Cohesion: 0.21
Nodes (9): addFlowDescribes(), flows, flowsLlm(), flowsRest(), pick(), PLANS, sampleOf(), SEEDED_FLOW (+1 more)

### Community 91 - "visual-snapshots.js"
Cohesion: 0.12
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "theme.js"
Cohesion: 0.18
Nodes (13): applyTheme(), getThemePreference(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark() (+5 more)

### Community 95 - "logs.js"
Cohesion: 0.12
Nodes (33): excerptLog(), escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), logsAskLlm(), usersEnsureDebugLevel(), runSoql() (+25 more)

### Community 96 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply() (+3 more)

### Community 97 - "release-state.js"
Cohesion: 0.18
Nodes (16): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), putSession(), gitCache (+8 more)

### Community 98 - "org-guide-data.js"
Cohesion: 0.33
Nodes (12): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+4 more)

### Community 99 - "mockLlm"
Cohesion: 0.16
Nodes (13): json(), mockCode(), mockLlm(), mockLwcBundle(), mockObjectPlan(), mockRevision(), addOrgGuideApps(), addOrgGuideDescribes() (+5 more)

### Community 100 - "decompile.js"
Cohesion: 0.20
Nodes (12): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+4 more)

### Community 101 - "compile.js"
Cohesion: 0.28
Nodes (7): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, WEEKDAYS

### Community 102 - "ai-flows-api.js"
Cohesion: 0.47
Nodes (9): flowBuilderPath(), activateFlow(), flowExists(), loadFlowVersion(), quote(), saveFlow(), tooling(), toolingQuery() (+1 more)

### Community 103 - "flow-xml.js"
Cohesion: 0.33
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), isSandbox() (+1 more)

### Community 104 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 105 - "omni-datamapper.test.js"
Cohesion: 0.24
Nodes (11): decodeXml(), fieldRefs(), flatFields(), parseDataMapper(), referencesTo(), searchDataMappers(), dataMapperFromText(), demo (+3 more)

### Community 106 - "extractSteps"
Cohesion: 0.39
Nodes (9): addPath(), counts(), extractSteps(), healthChecks(), ioTree(), loadObjects(), summary(), Overview() (+1 more)

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 626 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `ai-fallback.test.js` to `object-creator.js`, `background.js`, `runApiNamesToggle`, `inspector.js`, `SaralForce browser extension`, `llm-service.js`, `manifest.json`, `inspector-panel.js`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.059425145476988184 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `confirmDialog` to `release-sandboxes.js`, `app-tabs.js`, `object-creator.js`, `release-deploy.js`, `useFfSession`, `import.js`, `records.js`, `apex.js`, `ai-flows-ui.js`, `release-impact.js`, `omni-api.js`, `metadata-views.js`, `tabs/metadata.js`, `access-data.js`, `metadata-deploy.js`, `metadata-save.js`, `tabs/access.js`, `cmdt-data.js`, `ai-builder-api.js`, `api.js`, `queryAll`, `inspector.js`, `analytics-api.js`, `logs.js`, `ai-flows-api.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05630834086118639 - nodes in this community are weakly interconnected._
- **Why does `sfConn` connect `inspector.js` to `app-tabs.js`, `object-creator.js`, `release-deploy.js`, `useFfSession`, `import.js`, `records.js`, `apex.js`, `confirmDialog`, `tabs/org-guide.js`, `metadata-templates.js`, `metadata-views.js`, `tabs/metadata.js`, `access-data.js`, `metadata-deploy.js`, `metadata-save.js`, `cmdt-data.js`, `ai-builder-api.js`, `api.js`, `inspector-panel.js`, `queryAll`, `analytics-api.js`, `logs.js`, `ai-flows-api.js`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._