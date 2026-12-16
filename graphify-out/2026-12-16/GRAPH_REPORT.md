# Graph Report - sf-object-creator  (2026-12-10)

## Corpus Check
- 290 files · ~443,958 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 4, (none) 3, .csv 1)

## Summary
- 3276 nodes · 10671 edges · 104 communities (103 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 476 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0b5e9f99`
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
- access-data.js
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
- tabs/release-history.js
- metadata-templates.js
- object-builder-rules.js
- release-manual.js
- builder-fixes.test.js
- metadata-views.js
- tabs/metadata.js
- sharing-compare.js
- release.js
- ai-builder-ui.js
- soql-complete.js
- ai-usage-report.test.js
- metadata-deploy.js
- metadata-save.js
- ref_node_assert
- package.json
- ai.js
- tabs/access.js
- tabs/soql.js
- release-store.js
- docs/FEATURES.md
- cmdt-data.js
- compKey
- button.js
- core/metadata.js
- metadata-quality.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- api.js
- options.js
- hasValidConfig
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
- messaging.js
- inspector.js
- analytics-api.js
- list-view.js
- mock-sandboxes.js
- index.js
- ai-flows.test.js
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- mock-flows.js
- visual-snapshots.js
- XML
- theme.js
- sessionError
- logs.js
- dashboard.js
- release-state.js
- org-guide-data.js
- report-folder.js
- decompile.js
- compile.js
- ai-flows-api.js
- flow-xml.js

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
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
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

## Communities (104 total, 1 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (105): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+97 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (78): ALL_TYPES, allTypes(), arr(), buildDeployEntries(), CHILD_TAGS, CHILD_TYPES, chunkMembers(), classifyComponents() (+70 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.10
Nodes (59): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+51 more)

### Community 3 - "object-creator.js"
Cohesion: 0.05
Nodes (48): buildChatEntry(), CHAT_HISTORY_LIMIT, chatTime(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState(), oldestOtherHostChat() (+40 more)

### Community 4 - "App"
Cohesion: 0.06
Nodes (6): chatToState(), matchProfileFullName(), escapeSoqlString(), nextRetryName(), App, isGuestProfile()

### Community 5 - "release-deploy.js"
Cohesion: 0.08
Nodes (60): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+52 more)

### Community 6 - "release-ui.js"
Cohesion: 0.10
Nodes (38): permissionHolders(), briefDiff(), changesForPrompt(), compareCounts(), TYPE_PRESETS, backtrack(), diffLines(), diffStats() (+30 more)

### Community 7 - "useFfSession"
Cohesion: 0.16
Nodes (37): fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), ffFmtTs(), ApexJobsCard(), AuditCard(), ffAgo() (+29 more)

### Community 8 - "import.js"
Cohesion: 0.09
Nodes (51): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv() (+43 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "records.js"
Cohesion: 0.09
Nodes (40): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi() (+32 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (43): layoutGraph(), noOverlap(), sizeOf(), wrapText(), anchor(), apexFacts(), areaRanking(), asList() (+35 more)

### Community 12 - "apex.js"
Cohesion: 0.14
Nodes (29): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+21 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.18
Nodes (31): buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn(), removeEmptyLayoutColumns() (+23 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (53): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, contacts, coverage (+45 more)

### Community 15 - "access-data.js"
Cohesion: 0.19
Nodes (22): combineAccess(), RISKY_PERMISSIONS, soqlIdList(), capped(), loadCompareData(), loadPermSetList(), loadPermSetsWithPerms(), loadRoleGroupData() (+14 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.06
Nodes (41): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+33 more)

### Community 17 - "report-spec.js"
Cohesion: 0.12
Nodes (32): arr(), CHART_FROM_SF, CHART_TYPE_MAP, CHART_TYPES, chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS, DATE_GRANULARITIES (+24 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "flow-story.js"
Cohesion: 0.13
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 21 - "llm-service.js"
Cohesion: 0.12
Nodes (26): Celebrate(), CONFETTI_COLORS, CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), effectiveBaseUrl(), ensureProviderAccess(), FIXED_PROVIDER_ORIGINS (+18 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.09
Nodes (51): storyText(), An, accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress() (+43 more)

### Community 23 - "ai-builder.test.js"
Cohesion: 0.18
Nodes (19): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+11 more)

### Community 24 - "ai-flows-ui.js"
Cohesion: 0.19
Nodes (21): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+13 more)

### Community 25 - "llm.js"
Cohesion: 0.09
Nodes (39): USAGE_EVENT, abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean() (+31 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (46): assembleParentFile(), splitParentFile(), applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys (+38 more)

### Community 27 - "release-impact.js"
Cohesion: 0.09
Nodes (65): typeLabel(), codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15() (+57 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (102): togglePackageMember(), addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers() (+94 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.16
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListViewXml(), buildObjectXml(), buildProfileXml(), buildRecordTypeVisibilityXml() (+20 more)

### Community 30 - "ai-usage.js"
Cohesion: 0.18
Nodes (25): addToTotals(), aiUsageLog(), buildEntry(), clearAiUsageLog(), dayKey(), emit(), estimateTokens(), fmt() (+17 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (33): action, default_icon, default_title, background, service_worker, type, commands, open-object-creator (+25 more)

### Community 32 - "tabs/release-history.js"
Cohesion: 0.17
Nodes (25): mergeZipFiles(), splitKey(), names(), DRIFT_LABELS, formatBytes(), keyLabel(), lastReleaseAt(), nextVersion() (+17 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.08
Nodes (49): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), APEX_TEMPLATES, apexClassSource(), apexController() (+41 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.11
Nodes (30): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, FIELD_TYPES, findBalancedEnd(), firstObjectIn(), FORMULA_WORDS (+22 more)

### Community 35 - "release-manual.js"
Cohesion: 0.24
Nodes (15): detectSteps(), mergeRunbook(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt(), stepsFromAi() (+7 more)

### Community 36 - "builder-fixes.test.js"
Cohesion: 0.11
Nodes (10): CHAT_HISTORY_KEY, isDuplicateError(), isRelationshipCollisionError(), isSfId(), PROFILE_ALIASES, relationshipCollisionName(), doc, El (+2 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.07
Nodes (76): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+68 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.11
Nodes (28): explainMetadata(), listCmdtTypes(), ffGetObjects(), recordsListObjects(), currentHost(), isInspectorTab(), openMetadataInTab(), orgApiVersions() (+20 more)

### Community 39 - "sharing-compare.js"
Cohesion: 0.16
Nodes (22): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+14 more)

### Community 40 - "release.js"
Cohesion: 0.15
Nodes (24): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+16 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (34): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+26 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "ai-usage-report.test.js"
Cohesion: 0.17
Nodes (24): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, KEEP_DAYS (+16 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.12
Nodes (33): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+25 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.18
Nodes (24): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource(), langForPath() (+16 more)

### Community 46 - "ref_node_assert"
Cohesion: 0.16
Nodes (9): cleanDetail(), friendlyError(), RULES, FF_CRC_TABLE, ffCrc32(), ffXmlEscape(), ffZipStore(), toXlsxBlob() (+1 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.13
Nodes (38): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+30 more)

### Community 49 - "tabs/access.js"
Cohesion: 0.13
Nodes (21): effectiveAccess(), permSetDisplayName(), summarizeRiskyAccess(), fieldPermRows(), loadPermFieldNames(), riskyAssignments(), userPermSources(), ACCESS_EMPTY (+13 more)

### Community 50 - "tabs/soql.js"
Cohesion: 0.14
Nodes (25): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, formatSoql(), maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit() (+17 more)

### Community 51 - "release-store.js"
Cohesion: 0.12
Nodes (37): CRC_TABLE, dec, deflateRaw(), enc, inflateRaw(), readZip(), textToBytes(), writeZip() (+29 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "cmdt-data.js"
Cohesion: 0.23
Nodes (21): CMDT_FIELD_TYPES, cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+13 more)

### Community 54 - "compKey"
Cohesion: 0.15
Nodes (18): analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY(), normalizeProblem() (+10 more)

### Community 55 - "button.js"
Cohesion: 0.20
Nodes (23): applyLauncherPos(), clampPx(), closeSidebar(), closeUserPopup(), createButton(), defaultPx(), dismissLauncherTip(), fetchUserCard() (+15 more)

### Community 56 - "core/metadata.js"
Cohesion: 0.22
Nodes (16): asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps() (+8 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.16
Nodes (23): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+15 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.10
Nodes (43): normalizeGroupSpec(), listViewXml(), isSfId(), normalizeRecordSpec(), chartRowsFromRun(), toReportMetadata(), activeUsers(), AI_BUILDER_API (+35 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.16
Nodes (28): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+20 more)

### Community 62 - "options.js"
Cohesion: 0.10
Nodes (19): setShowUsageToast(), GITHUB_ORIGIN, saveGithubConfig(), testGithub(), checkProviderNetworkAccess(), providerPermissionOrigins(), setCelebrateVariant(), addon/options.css (+11 more)

### Community 63 - "hasValidConfig"
Cohesion: 0.16
Nodes (21): handbookPrompt(), businessPrompt(), eli5Batches(), orgGuideBusiness(), orgGuideEli5(), forgetBook(), loadBook(), openDb() (+13 more)

### Community 64 - "spec.js"
Cohesion: 0.19
Nodes (20): apiNameOf(), addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "core/access.js"
Cohesion: 0.11
Nodes (37): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+29 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.17
Nodes (12): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+4 more)

### Community 67 - "github.js"
Cohesion: 0.28
Nodes (13): base64ToBytes(), bytesToBase64(), branchSha(), commitFiles(), gh(), listBranches(), listPaths(), openPullRequest() (+5 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "queryAll"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.17
Nodes (20): BOOL_TAGS, dataMapperFiles(), dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula() (+12 more)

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
Nodes (19): apiFieldKind(), apiNamesToast(), buildApiChip(), buildApiKindChip(), copyApiText(), copyTextPlain(), deepElements(), ensureApiNamesStyle() (+11 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "messaging.js"
Cohesion: 0.21
Nodes (12): getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord(), runningAsExtensionPage() (+4 more)

### Community 80 - "inspector.js"
Cohesion: 0.12
Nodes (31): apiVersion, defaultApiVersion, getMyDomain(), sfConn, usersEnsureDebugLevel(), ffIsSfId(), ffRecordUrl(), openRecordInSf() (+23 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.20
Nodes (19): dashboardContext(), folderApply(), addFolderShares(), base(), createFolder(), createReport(), deleteDashboard(), deleteFolder() (+11 more)

### Community 82 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.10
Nodes (22): groupKind, list(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE, low() (+14 more)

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

### Community 93 - "theme.js"
Cohesion: 0.18
Nodes (12): applyTheme(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark(), THEME_KEY (+4 more)

### Community 95 - "logs.js"
Cohesion: 0.22
Nodes (19): logsAskLlm(), parseApexLog(), useUnmountSignal(), runSoql(), ffDatetimeLocal(), logsCreateTraceFlag(), logsDeleteApexLog(), logsDeleteTraceFlag() (+11 more)

### Community 96 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardKind, dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc() (+3 more)

### Community 97 - "release-state.js"
Cohesion: 0.16
Nodes (19): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), putSession(), gitCache (+11 more)

### Community 98 - "org-guide-data.js"
Cohesion: 0.30
Nodes (13): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+5 more)

### Community 99 - "report-folder.js"
Cohesion: 0.29
Nodes (6): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES

### Community 100 - "decompile.js"
Cohesion: 0.22
Nodes (11): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+3 more)

### Community 101 - "compile.js"
Cohesion: 0.24
Nodes (8): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, OPS, WEEKDAYS

### Community 102 - "ai-flows-api.js"
Cohesion: 0.47
Nodes (9): flowBuilderPath(), activateFlow(), flowExists(), loadFlowVersion(), quote(), saveFlow(), tooling(), toolingQuery() (+1 more)

### Community 103 - "flow-xml.js"
Cohesion: 0.33
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), isSandbox() (+1 more)

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 629 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `object-creator.js` to `ai-fallback.test.js`, `background.js`, `records.js`, `inspector.js`, `SaralForce browser extension`, `llm-service.js`, `button.js`, `options.js`, `manifest.json`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05511566526936811 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App` to `object-builder-rules.js`, `object-creator.js`, `metadata-soap.js`, `messaging.js`, `tour-runner.js`, `metadata-xml.js`, `theme.js`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.050187265917602995 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `inspector.js` to `release-sandboxes.js`, `app-tabs.js`, `object-creator.js`, `release-deploy.js`, `useFfSession`, `import.js`, `records.js`, `apex.js`, `access-data.js`, `ai-flows-ui.js`, `release-impact.js`, `omnistudio.js`, `metadata-views.js`, `tabs/metadata.js`, `release.js`, `metadata-deploy.js`, `metadata-save.js`, `tabs/soql.js`, `cmdt-data.js`, `ai-builder-api.js`, `api.js`, `queryAll`, `analytics-api.js`, `logs.js`, `ai-flows-api.js`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._