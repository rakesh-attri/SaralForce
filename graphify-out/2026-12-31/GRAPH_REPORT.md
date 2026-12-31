# Graph Report - sf-object-creator  (2026-12-31)

## Corpus Check
- 306 files · ~464,980 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3470 nodes · 11292 edges · 109 communities (107 shown, 2 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 508 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e0ea79a8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- El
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
- tabs/org-guide.js
- background.js
- deploy-errors.js
- omnistudio.js
- mock-release.js
- release.js
- omnistudio.js
- metadata-xml.js
- ai-usage.js
- manifest.json
- ai-builder.test.js
- metadata-templates.js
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
- ai-fallback.test.js
- package.json
- ai.js
- release-manual.js
- theme.js
- tabs/release-history.js
- docs/FEATURES.md
- sharing-compare.js
- handbook.js
- tabs/access.js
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
- core/soql.js
- Metadata browser
- package.js
- github.js
- mock-omni.js
- readme-screenshots.js
- with
- org-vault.js
- sf-client.js
- code-outline.js
- button.js
- showcase.js
- SaralForce Privacy Policy
- import.js
- SearchSelect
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
- inspector.js
- dashboard.js
- plan-fields.js
- ai-flows-ui.js
- code-ai.js
- list-view.js
- deploy-api.js
- apex-lint.js
- pinError
- SandShift release center
- decompile.js
- security.test.js
- compile.js

## God Nodes (most connected - your core abstractions)
1. `App` - 98 edges
2. `DeployView()` - 69 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 55 edges
5. `confirmDialog()` - 52 edges
6. `escapeSoqlString()` - 50 edges
7. `safeCopyText()` - 49 edges
8. `queryAll()` - 45 edges
9. `downloadText()` - 44 edges
10. `bytesToText()` - 42 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `connectedOrg()` --calls--> `decrypt()`  [EXTRACTED]
  test/unit/org-login-worker.test.js → addon/core/org-vault.js

## Import Cycles
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (109 total, 2 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (98): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+90 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (61): ALL_TYPES, arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+53 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+52 more)

### Community 3 - "El"
Cohesion: 0.22
Nodes (3): El, el(), item()

### Community 4 - "App"
Cohesion: 0.07
Nodes (5): escapeSoqlString(), isNonTransientDeployError(), sortFieldsForDeploy(), App, isGuestProfile()

### Community 5 - "release-deploy.js"
Cohesion: 0.10
Nodes (43): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+35 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.10
Nodes (33): ENV_LABELS, MAX_ORGS, MIN_PIN, MIN_UNLOCK_PIN, validateCustomUrl(), validateOrg(), activeTabId(), App() (+25 more)

### Community 7 - "useFfSession"
Cohesion: 0.16
Nodes (36): fmtDateTime(), fmtNum(), fmtSfCell(), ffFmtTs(), ApexJobsCard(), AuditCard(), ffAgo(), fmtStorage() (+28 more)

### Community 8 - "session-state.js"
Cohesion: 0.20
Nodes (23): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+15 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.10
Nodes (24): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+16 more)

### Community 10 - "tabs/soql.js"
Cohesion: 0.10
Nodes (44): explainSoql(), suggestSoqlFix(), toCsv(), _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi(), _ffDescribeCache (+36 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (43): layoutGraph(), noOverlap(), sizeOf(), wrapText(), anchor(), apexFacts(), areaRanking(), asList() (+35 more)

### Community 12 - "apex.js"
Cohesion: 0.13
Nodes (28): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+20 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.12
Nodes (33): isSfId(), matchProfileFullName(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair() (+25 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (57): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+49 more)

### Community 15 - "coverage-run.js"
Cohesion: 0.15
Nodes (29): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+21 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.09
Nodes (23): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Free (test) AI provider (+15 more)

### Community 17 - "report-spec.js"
Cohesion: 0.12
Nodes (32): arr(), CHART_FROM_SF, CHART_TYPE_MAP, CHART_TYPES, chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS, DATE_GRANULARITIES (+24 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.14
Nodes (21): parseLimitUsage(), describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms() (+13 more)

### Community 20 - "release-compare.js"
Cohesion: 0.09
Nodes (52): permissionHolders(), inRange(), trustedDate(), chunkMembers(), classifyComponents(), compareCounts(), dependencyGaps(), fileWeight() (+44 more)

### Community 21 - "llm-service.js"
Cohesion: 0.07
Nodes (40): setShowUsageToast(), openInspectorInNewTab(), CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl(), ensureProviderAccess() (+32 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.08
Nodes (56): storyText(), handbookPrompt(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness(), orgGuideEli5(), COMMON_OBJECTS (+48 more)

### Community 23 - "background.js"
Cohesion: 0.14
Nodes (32): CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), finishPendingLogin(), forgetPendingLogins(), handleCapture() (+24 more)

### Community 24 - "deploy-errors.js"
Cohesion: 0.13
Nodes (21): compKey(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY() (+13 more)

### Community 25 - "omnistudio.js"
Cohesion: 0.09
Nodes (44): togglePackageMember(), checkSample(), diffCsvRows(), filterText(), formulas(), mappingCsvRows(), mappings(), orderNote() (+36 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (44): splitParentFile(), applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys, DESCRIBE (+36 more)

### Community 27 - "release.js"
Cohesion: 0.08
Nodes (50): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), sourceMemberDeletes(), allTypes(), packageCount() (+42 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.07
Nodes (61): addPath(), buildModel(), counts(), decodeXml(), diffDataMappers(), diffSummary(), ENTITIES, extractSteps() (+53 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+20 more)

### Community 30 - "ai-usage.js"
Cohesion: 0.10
Nodes (47): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+39 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (34): action, default_icon, default_popup, default_title, background, service_worker, type, commands (+26 more)

### Community 32 - "ai-builder.test.js"
Cohesion: 0.18
Nodes (19): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+11 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.10
Nodes (27): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), AURA_INTERFACES, AURA_TEMPLATES, FLOW_KINDS (+19 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.09
Nodes (48): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+40 more)

### Community 35 - "core/access.js"
Cohesion: 0.12
Nodes (29): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+21 more)

### Community 36 - "llm.js"
Cohesion: 0.11
Nodes (37): buildEntry(), estimateTokens(), recordAiCall(), abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit() (+29 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.21
Nodes (27): fileIcon(), fileLabel(), ALL_EVENTS, ApexView(), AURA_EXT, AURA_ORDER, AuraView(), byId() (+19 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.09
Nodes (37): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, explainMetadata(), listCmdtTypes(), ffGetObjects(), recordsListObjects() (+29 more)

### Community 39 - "release-impact.js"
Cohesion: 0.10
Nodes (42): mergeMembers(), typeLabel(), codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings() (+34 more)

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
Nodes (24): accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress(), explainFlexiPage(), lc() (+16 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.10
Nodes (44): CMDT_FIELD_TYPES, cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+36 more)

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
Cohesion: 0.14
Nodes (28): lintText(), AI_CODE_KINDS, PROMPT_SENSITIVE_TYPES, askAiJson(), apexList(), bundleForPrompt(), checkLwcBundle(), mergeRevision() (+20 more)

### Community 49 - "release-manual.js"
Cohesion: 0.15
Nodes (22): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+14 more)

### Community 50 - "theme.js"
Cohesion: 0.18
Nodes (13): applyTheme(), getThemePreference(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark() (+5 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.09
Nodes (54): componentsFromZip(), sourcePathType(), bytesToText(), crc32(), CRC_TABLE, dec, deflateRaw(), enc (+46 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.17
Nodes (16): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Export (Data API / Bulk API 2.0), Import, Debug Logs and Profile (+8 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.18
Nodes (18): ACCESS, buildSharingPageMatrix(), differs(), objOfKey(), SETTING_LABELS, settingLabel(), settingsFromXml(), SHARE_MODEL (+10 more)

### Community 54 - "handbook.js"
Cohesion: 0.13
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 55 - "tabs/access.js"
Cohesion: 0.13
Nodes (21): diffSummary(), filterMatrix(), markUnreadSections(), matchPermSet(), matchUser(), mergeCompareData(), pickKey(), splitPick() (+13 more)

### Community 56 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 57 - "access-data.js"
Cohesion: 0.17
Nodes (25): combineAccess(), soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames(), loadPermSetList(), loadPermSetsWithPerms() (+17 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.10
Nodes (44): normalizeGroupSpec(), listViewXml(), isSfId(), normalizeRecordSpec(), chartRowsFromRun(), toReportMetadata(), activeUsers(), AI_BUILDER_API (+36 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.17
Nodes (22): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), An (+14 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "record-nav-ui.js"
Cohesion: 0.21
Nodes (19): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+11 more)

### Community 62 - "object-creator.js"
Cohesion: 0.05
Nodes (62): buildChatEntry(), CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState() (+54 more)

### Community 63 - "ai-flows-api.js"
Cohesion: 0.20
Nodes (19): flowBuilderPath(), ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue() (+11 more)

### Community 64 - "spec.js"
Cohesion: 0.19
Nodes (20): apiNameOf(), addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "org-oauth.js"
Cohesion: 0.16
Nodes (24): base64url(), buildAuthUrl(), DEFAULT_CLIENT_ID, exchangeCode(), makePkce(), OAUTH_SCOPE, postForm(), postToken() (+16 more)

### Community 66 - "core/soql.js"
Cohesion: 0.47
Nodes (7): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit()

### Community 67 - "Metadata browser"
Cohesion: 0.29
Nodes (8): Metadata draft editor and Check compile, Metadata browser, OmniStudio Data Mappers, Org Handbook and Technical map, package.xml basket, Sandbox Studio, SandShift release center, Schema viewer and Data quality

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "github.js"
Cohesion: 0.21
Nodes (17): base64ToBytes(), branchSha(), commitFiles(), gh(), GITHUB_ORIGIN, githubConfig(), listBranches(), listPaths() (+9 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.17
Nodes (20): BOOL_TAGS, dataMapperFiles(), dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula() (+12 more)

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

### Community 75 - "code-outline.js"
Cohesion: 0.23
Nodes (18): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+10 more)

### Community 76 - "button.js"
Cohesion: 0.06
Nodes (81): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), buttonLabel(), checkSaveOffer(), clampPx() (+73 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "import.js"
Cohesion: 0.07
Nodes (67): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv() (+59 more)

### Community 80 - "SearchSelect"
Cohesion: 0.26
Nodes (18): describeSharingDiff(), markUnreadSharing(), sharingPageSummary(), filterComboOptions(), SearchSelect(), CompareSide(), OmniStudioTab(), OrgDeployments() (+10 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.13
Nodes (23): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, dashboardContext(), folderApply() (+15 more)

### Community 82 - "ai-flows.test.js"
Cohesion: 0.17
Nodes (14): chatSystem(), chatUser(), contextText(), parsePlan(), planSystem(), planUser(), SAMPLES, specSystem() (+6 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.10
Nodes (22): groupKind, list(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE, low() (+14 more)

### Community 85 - "core/metadata.js"
Cohesion: 0.22
Nodes (16): asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps() (+8 more)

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
Cohesion: 0.24
Nodes (8): addFlowDescribes(), flows, flowsLlm(), pick(), PLANS, sampleOf(), SEEDED_FLOW, SPECS

### Community 91 - "visual-snapshots.js"
Cohesion: 0.09
Nodes (14): cleanDetail(), friendlyError(), RULES, [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS (+6 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "org-login-worker.test.js"
Cohesion: 0.16
Nodes (9): createVault(), fingerprintFields(), randomB64(), saveOrg(), VAULT_KEY, connectedOrg(), local, opened (+1 more)

### Community 95 - "inspector.js"
Cohesion: 0.07
Nodes (60): escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), apiVersion, defaultApiVersion, getMyDomain(), sfConn (+52 more)

### Community 96 - "dashboard.js"
Cohesion: 0.23
Nodes (12): COMPONENT_TYPES, dashboardApiName(), dashboardKind, dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc() (+4 more)

### Community 97 - "plan-fields.js"
Cohesion: 0.24
Nodes (10): describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults(), fieldDetailSummary(), NEEDS_DETAILS, permissionSetNameFor() (+2 more)

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.19
Nodes (21): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+13 more)

### Community 99 - "code-ai.js"
Cohesion: 0.36
Nodes (11): AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly(), expectedPaths(), fileFor() (+3 more)

### Community 100 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 101 - "deploy-api.js"
Cohesion: 0.17
Nodes (23): chunk(), keepListRow(), bytesToBase64(), reportSessionExpired(), cancelDeploy(), connFor(), ctxFor(), deployStatus() (+15 more)

### Community 102 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 103 - "pinError"
Cohesion: 0.67
Nodes (6): pinError(), App(), later(), save(), close(), send()

### Community 104 - "SandShift release center"
Cohesion: 0.33
Nodes (6): Metadata workbench, OmniStudio Data Mapper explorer, Org Handbook, package.xml basket, Sandbox Studio, SandShift release center

### Community 107 - "decompile.js"
Cohesion: 0.22
Nodes (11): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+3 more)

### Community 110 - "security.test.js"
Cohesion: 0.25
Nodes (9): findLiveSession(), getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), syncActionPopup(), syncAllActionPopups(), myDomainLabel() (+1 more)

### Community 112 - "compile.js"
Cohesion: 0.24
Nodes (8): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, OPS, WEEKDAYS

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 651 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `object-creator.js` to `tabs/metadata.js`, `button.js`, `ai-fallback.test.js`, `SaralForce browser extension`, `llm-service.js`, `background.js`, `manifest.json`, `inspector.js`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05989010989010989 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `inspector.js` to `release-sandboxes.js`, `app-tabs.js`, `release-deploy.js`, `useFfSession`, `session-state.js`, `tabs/soql.js`, `apex.js`, `coverage-run.js`, `release.js`, `omnistudio.js`, `metadata-views.js`, `tabs/metadata.js`, `release-impact.js`, `metadata-deploy.js`, `metadata-save.js`, `access-data.js`, `ai-builder-api.js`, `record-nav-ui.js`, `object-creator.js`, `ai-flows-api.js`, `import.js`, `analytics-api.js`, `ai-flows-ui.js`, `deploy-api.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.053830227743271224 - nodes in this community are weakly interconnected._
- **Why does `confirmDialog()` connect `coverage-run.js` to `release-sandboxes.js`, `ai-flows-ui.js`, `release-deploy.js`, `tabs/metadata.js`, `org-logins-ui.js`, `session-state.js`, `ai-builder-ui.js`, `metadata-deploy.js`, `import.js`, `release-manual.js`, `tabs/release-history.js`, `tabs/org-guide.js`, `tabs/access.js`, `ai-usage.js`, `inspector.js`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._