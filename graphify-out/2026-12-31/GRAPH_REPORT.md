# Graph Report - sf-object-creator  (2026-12-31)

## Corpus Check
- 319 files · ~477,878 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3587 nodes · 11619 edges · 113 communities (111 shown, 2 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 521 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a6434092`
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
- coverage-run.js
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- release-compare.js
- llm-service.js
- OrgGuideView
- background.js
- deploy-errors.js
- release-compare.js
- mock-release.js
- release.js
- omnistudio.js
- metadata-xml.js
- ai-usage.js
- manifest.json
- ai-builder.test.js
- bundle-order.test.js
- object-builder-rules.js
- tabs/access.js
- llm.js
- metadata-views.js
- tabs/metadata.js
- release-impact.js
- metadata-quality.js
- ai-builder-ui.js
- soql-complete.js
- tabs/org-guide.js
- metadata-deploy.js
- metadata-save.js
- ai-fallback.test.js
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
- export.js
- cmdt-data.js
- analytics-api.js
- ai-flows.test.js
- mock-sandboxes.js
- index.js
- core/metadata.js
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
- dashboard.js
- plan-fields.js
- ai-flows-ui.js
- import-run.test.js
- list-view.js
- deploy-api.js
- apex-lint.js
- pinError
- logs.js
- import-map.js
- org-guide-data.js
- decompile.js
- mock-import.js
- security.test.js
- Free (test) AI provider
- compile.js

## God Nodes (most connected - your core abstractions)
1. `App` - 98 edges
2. `DeployView()` - 73 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 58 edges
5. `confirmDialog()` - 52 edges
6. `escapeSoqlString()` - 50 edges
7. `safeCopyText()` - 49 edges
8. `queryAll()` - 45 edges
9. `downloadText()` - 44 edges
10. `bytesToText()` - 43 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (113 total, 2 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.05
Nodes (108): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), backupOrigin(), endpointKind() (+100 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (64): ALL_TYPES, arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+56 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (61): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+53 more)

### Community 3 - "builder-fixes.test.js"
Cohesion: 0.07
Nodes (23): buildChatEntry(), CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState() (+15 more)

### Community 4 - "App"
Cohesion: 0.07
Nodes (4): escapeSoqlString(), fieldDefaults(), App, isGuestProfile()

### Community 5 - "release-deploy.js"
Cohesion: 0.09
Nodes (52): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), permissionHolders(), sizeProblems() (+44 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.10
Nodes (33): ENV_LABELS, MAX_ORGS, MIN_PIN, MIN_UNLOCK_PIN, validateCustomUrl(), validateOrg(), activeTabId(), App() (+25 more)

### Community 7 - "useFfSession"
Cohesion: 0.16
Nodes (36): fmtDateTime(), fmtNum(), fmtSfCell(), ffFmtTs(), ApexJobsCard(), AuditCard(), ffAgo(), fmtStorage() (+28 more)

### Community 8 - "session-state.js"
Cohesion: 0.16
Nodes (24): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+16 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (22): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), ClaudeProvider, headers(), stopReasonError(), finishCheck() (+14 more)

### Community 10 - "tabs/soql.js"
Cohesion: 0.11
Nodes (41): explainSoql(), Celebrate(), CONFETTI_COLORS, downloadText(), flattenRecord(), stripAttributes(), _ffApiMode, ffApiModeOf() (+33 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (43): layoutGraph(), noOverlap(), sizeOf(), wrapText(), anchor(), apexFacts(), areaRanking(), asList() (+35 more)

### Community 12 - "apex.js"
Cohesion: 0.12
Nodes (32): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+24 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.13
Nodes (32): matchProfileFullName(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+24 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (56): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+48 more)

### Community 15 - "coverage-run.js"
Cohesion: 0.11
Nodes (41): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+33 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.09
Nodes (25): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Getting around (launcher, tool bar, themes) (+17 more)

### Community 17 - "report-spec.js"
Cohesion: 0.14
Nodes (26): arr(), CHART_FROM_SF, CHART_TYPE_MAP, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS (+18 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "release-compare.js"
Cohesion: 0.10
Nodes (41): allTypes(), otherTypes(), backtrack(), diffLines(), diffStats(), myers(), sideBySide(), splitLines() (+33 more)

### Community 21 - "llm-service.js"
Cohesion: 0.10
Nodes (19): setShowUsageToast(), openInspectorInNewTab(), setOpenInspectorInNewTab(), checkProviderNetworkAccess(), getCelebrateVariant(), providerPermissionOrigins(), setCelebrateVariant(), addon/options.css (+11 more)

### Community 22 - "OrgGuideView"
Cohesion: 0.16
Nodes (18): handbookPrompt(), businessPrompt(), eli5Batches(), orgGuideBusiness(), orgGuideEli5(), forgetBook(), loadBook(), openDb() (+10 more)

### Community 23 - "background.js"
Cohesion: 0.14
Nodes (32): CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), finishPendingLogin(), forgetPendingLogins(), handleCapture() (+24 more)

### Community 24 - "deploy-errors.js"
Cohesion: 0.10
Nodes (20): analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY(), normalizeProblem() (+12 more)

### Community 25 - "release-compare.js"
Cohesion: 0.11
Nodes (44): chunkMembers(), classifyComponents(), compareCounts(), compKey(), componentsFromZip(), componentText(), dependencyGaps(), membersFromKeys() (+36 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (47): dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys (+39 more)

### Community 27 - "release.js"
Cohesion: 0.09
Nodes (47): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+39 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (99): addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers(), diffSummary() (+91 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+20 more)

### Community 30 - "ai-usage.js"
Cohesion: 0.17
Nodes (24): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, CHEAPER (+16 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (34): action, default_icon, default_popup, default_title, background, service_worker, type, commands (+26 more)

### Community 32 - "ai-builder.test.js"
Cohesion: 0.12
Nodes (29): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+21 more)

### Community 33 - "bundle-order.test.js"
Cohesion: 0.48
Nodes (5): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode()

### Community 34 - "object-builder-rules.js"
Cohesion: 0.08
Nodes (49): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+41 more)

### Community 35 - "tabs/access.js"
Cohesion: 0.08
Nodes (53): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), combineAccess(), COMPARE_PARTS (+45 more)

### Community 36 - "llm.js"
Cohesion: 0.12
Nodes (33): abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean(), aiReuse() (+25 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.12
Nodes (46): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+38 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.07
Nodes (51): erLayout(), packageCount(), relationshipsFromDescribe(), summarizeFlow(), togglePackageMember(), INSPECTOR_TABS, InspectorPanel(), SessionBar() (+43 more)

### Community 39 - "release-impact.js"
Cohesion: 0.10
Nodes (43): mergeMembers(), typeLabel(), codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings() (+35 more)

### Community 40 - "metadata-quality.js"
Cohesion: 0.19
Nodes (20): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+12 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (35): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+27 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "tabs/org-guide.js"
Cohesion: 0.09
Nodes (51): An, FLOW_KIND_LABEL, accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress() (+43 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.17
Nodes (23): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+15 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.18
Nodes (24): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource(), langForPath() (+16 more)

### Community 46 - "ai-fallback.test.js"
Cohesion: 0.19
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.11
Nodes (40): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+32 more)

### Community 49 - "release-manual.js"
Cohesion: 0.19
Nodes (18): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+10 more)

### Community 50 - "inspector.js"
Cohesion: 0.11
Nodes (29): apiVersion, defaultApiVersion, getMyDomain(), sfConn, FF_I_BOOKMARK, FF_I_CLOCK, FF_I_DOC, FF_I_ZAP (+21 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.12
Nodes (44): splitKey(), UNDELETABLE_TYPES, DRIFT_LABELS, driftRows(), formatBytes(), keyLabel(), lc(), nextVersion() (+36 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.17
Nodes (16): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Export (Data API / Bulk API 2.0), Import, Debug Logs and Profile (+8 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 54 - "handbook.js"
Cohesion: 0.13
Nodes (36): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+28 more)

### Community 55 - "llm-service.js"
Cohesion: 0.12
Nodes (25): CLAUDE_DEFAULT_MODEL, CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), effectiveBaseUrl(), ensureProviderAccess(), FIXED_PROVIDER_ORIGINS, getCachedModels() (+17 more)

### Community 56 - "metadata-templates.js"
Cohesion: 0.10
Nodes (43): CMDT_FIELD_TYPES, APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), AURA_INTERFACES, AURA_TEMPLATES (+35 more)

### Community 57 - "access-data.js"
Cohesion: 0.16
Nodes (27): effectiveAccess(), permSetDisplayName(), soqlIdList(), summarizeRiskyAccess(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames() (+19 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.13
Nodes (37): normalizeGroupSpec(), matchUsers(), coerceValue(), isSfId(), normalizeRecordSpec(), activeUsers(), allObjects(), cache (+29 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "record-nav-ui.js"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 62 - "object-creator.js"
Cohesion: 0.06
Nodes (47): saveInspectorState(), getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord() (+39 more)

### Community 63 - "ai-flows-api.js"
Cohesion: 0.32
Nodes (12): flowBuilderPath(), host(), orgUrl(), activateFlow(), flowExists(), isSandbox(), loadFlowVersion(), quote() (+4 more)

### Community 64 - "spec.js"
Cohesion: 0.19
Nodes (20): apiNameOf(), addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "org-oauth.js"
Cohesion: 0.16
Nodes (24): base64url(), buildAuthUrl(), DEFAULT_CLIENT_ID, exchangeCode(), makePkce(), OAUTH_SCOPE, postForm(), postToken() (+16 more)

### Community 66 - "ai-usage.js"
Cohesion: 0.17
Nodes (26): addToTotals(), aiUsageLog(), buildEntry(), clearAiUsageLog(), dayKey(), emit(), estimateTokens(), fmt() (+18 more)

### Community 67 - "Metadata browser"
Cohesion: 0.29
Nodes (8): Metadata draft editor and Check compile, Metadata browser, OmniStudio Data Mappers, Org Handbook and Technical map, package.xml basket, Sandbox Studio, SandShift release center, Schema viewer and Data quality

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "github.js"
Cohesion: 0.18
Nodes (20): base64ToBytes(), bytesToBase64(), branchSha(), commitFiles(), gh(), GITHUB_ORIGIN, githubConfig(), listBranches() (+12 more)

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
Nodes (35): takePendingLogin(), AUTOLOGIN_MARK, CAPTURE_TTL_MS, captureOffer(), dec, decrypt(), deleteOrg(), deriveKey() (+27 more)

### Community 74 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 75 - "import-run.js"
Cohesion: 0.14
Nodes (22): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), csvEscape(), csvProblemText(), guardFormula(), parseCsv() (+14 more)

### Community 76 - "button.js"
Cohesion: 0.06
Nodes (81): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), buttonLabel(), checkSaveOffer(), clampPx() (+73 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "export.js"
Cohesion: 0.08
Nodes (49): decodeCsvBytes(), applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, formatSoql(), maskNested(), maskStrings(), soqlFromObject() (+41 more)

### Community 80 - "cmdt-data.js"
Cohesion: 0.20
Nodes (23): cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult(), toApiName() (+15 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.12
Nodes (24): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, dashboardContext(), folderApply() (+16 more)

### Community 82 - "ai-flows.test.js"
Cohesion: 0.26
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), describes (+1 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.09
Nodes (21): dashboardKind, groupKind, list(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+13 more)

### Community 85 - "core/metadata.js"
Cohesion: 0.28
Nodes (12): asList(), conditionText(), elementDetails(), elementNext(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps(), flowValue() (+4 more)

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
Cohesion: 0.16
Nodes (9): createVault(), fingerprintFields(), randomB64(), saveOrg(), VAULT_KEY, connectedOrg(), local, opened (+1 more)

### Community 95 - "users.js"
Cohesion: 0.21
Nodes (17): escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), usersEnsureDebugLevel(), FF_I_SLIDERS, ffIcon(), ffIsSfId() (+9 more)

### Community 96 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply() (+3 more)

### Community 97 - "plan-fields.js"
Cohesion: 0.17
Nodes (14): isDuplicateError(), isRelationshipCollisionError(), PROFILE_ALIASES, relationshipCollisionName(), sortFieldsForDeploy(), describeFieldType(), describeToProposal(), EXISTING_EDITABLE (+6 more)

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.13
Nodes (33): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+25 more)

### Community 99 - "import-run.test.js"
Cohesion: 0.18
Nodes (19): ffBuildBulkCsv(), ffDataResultFiles(), createImportRuns(), collect(), finish(), follow(), patch(), pickUp() (+11 more)

### Community 100 - "list-view.js"
Cohesion: 0.21
Nodes (15): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), listViewXml(), normalizeListViewSpec() (+7 more)

### Community 101 - "deploy-api.js"
Cohesion: 0.15
Nodes (26): chunk(), keepListRow(), STANDARD_VALUE_SETS, reportSessionExpired(), validateInSalesforce(), cancelDeploy(), connFor(), ctxFor() (+18 more)

### Community 102 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 103 - "pinError"
Cohesion: 0.67
Nodes (6): pinError(), App(), later(), save(), close(), send()

### Community 104 - "logs.js"
Cohesion: 0.19
Nodes (21): logsAskLlm(), AnalysisReport(), analysisSectionKind(), parseAnalysisSections(), parseApexLog(), runSoql(), ffDatetimeLocal(), logsCreateTraceFlag() (+13 more)

### Community 105 - "import-map.js"
Cohesion: 0.19
Nodes (13): FF_NUMBER_TYPES, ffIsSfId(), ffNormalizeImportValue(), ffPlainNumber(), ffPrepareRows(), ffValidateImport(), fmtNum(), RFC-4180 (+5 more)

### Community 106 - "org-guide-data.js"
Cohesion: 0.30
Nodes (13): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+5 more)

### Community 107 - "decompile.js"
Cohesion: 0.22
Nodes (11): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+3 more)

### Community 108 - "mock-import.js"
Cohesion: 0.39
Nodes (7): body(), csv(), importRest(), jobs, jobState(), newId(), received

### Community 110 - "security.test.js"
Cohesion: 0.25
Nodes (9): findLiveSession(), getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), syncActionPopup(), syncAllActionPopups(), myDomainLabel() (+1 more)

### Community 111 - "Free (test) AI provider"
Cohesion: 0.67
Nodes (3): Free (test) AI provider, Safety, privacy and limits, Security and Permissions

### Community 112 - "compile.js"
Cohesion: 0.24
Nodes (8): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, OPS, WEEKDAYS

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Org Handbook`, `Sandbox Studio`, `Access (Compare, Sharing, Risky, Approvals)` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 682 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `tabs/metadata.js` to `button.js`, `ai-fallback.test.js`, `SaralForce browser extension`, `inspector.js`, `background.js`, `llm-service.js`, `llm-service.js`, `object-creator.js`, `manifest.json`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Org Handbook` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05113718673040707 - nodes in this community are weakly interconnected._
- **Why does `confirmDialog()` connect `coverage-run.js` to `release-sandboxes.js`, `ai-flows-ui.js`, `tabs/access.js`, `ai-usage.js`, `release-deploy.js`, `tabs/metadata.js`, `org-logins-ui.js`, `session-state.js`, `ai-builder-ui.js`, `logs.js`, `tabs/org-guide.js`, `export.js`, `cmdt-data.js`, `release-manual.js`, `inspector.js`, `tabs/release-history.js`, `OrgGuideView`, `users.js`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.048618048618048616 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `inspector.js` to `release-sandboxes.js`, `app-tabs.js`, `release-deploy.js`, `useFfSession`, `session-state.js`, `tabs/soql.js`, `apex.js`, `coverage-run.js`, `release.js`, `omnistudio.js`, `metadata-views.js`, `tabs/metadata.js`, `release-impact.js`, `metadata-deploy.js`, `metadata-save.js`, `access-data.js`, `ai-builder-api.js`, `record-nav-ui.js`, `object-creator.js`, `ai-flows-api.js`, `export.js`, `cmdt-data.js`, `analytics-api.js`, `users.js`, `ai-flows-ui.js`, `deploy-api.js`, `logs.js`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._