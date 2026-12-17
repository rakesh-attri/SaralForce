# Graph Report - sf-object-creator  (2026-12-16)

## Corpus Check
- 296 files · ~449,771 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3342 nodes · 10879 edges · 100 communities (98 shown, 2 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 488 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `934f36ba`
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
- ref_node_assert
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
- release-manual.js
- metadata-templates.js
- object-builder-rules.js
- tabs/access.js
- builder-fixes.test.js
- metadata-views.js
- tabs/metadata.js
- access-data.js
- compKey
- ai-builder-ui.js
- soql-complete.js
- handbook-plus.js
- metadata-deploy.js
- metadata-save.js
- confirmDialog
- package.json
- ai.js
- tabs/access.js
- export.js
- release-store.js
- docs/FEATURES.md
- sharing-compare.js
- handbook.js
- openSidebar
- plan-fields.js
- metadata-quality.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- api.js
- createButton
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
- sessionError
- inspector.js
- dashboard.js
- org-guide-data.js
- decompile.js
- compile.js
- ai-flows-api.js
- flow-xml.js
- apex-lint.js

## God Nodes (most connected - your core abstractions)
1. `App` - 98 edges
2. `DeployView()` - 69 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 55 edges
5. `escapeSoqlString()` - 50 edges
6. `confirmDialog()` - 50 edges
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

## Communities (100 total, 2 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (100): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+92 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (85): ALL_TYPES, arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+77 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): bestTabSetting(), explainTabAccess(), tabAccessReport(), appTabsResolveCurrentUserId(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+52 more)

### Community 3 - "object-creator.js"
Cohesion: 0.05
Nodes (52): saveInspectorState(), isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName(), getParentOrigin(), isFromTrustedParent() (+44 more)

### Community 5 - "release-deploy.js"
Cohesion: 0.07
Nodes (62): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+54 more)

### Community 6 - "release-ui.js"
Cohesion: 0.11
Nodes (36): permissionHolders(), inRange(), trustedDate(), dependencyGaps(), presetTypes(), TYPE_PRESETS, backtrack(), diffLines() (+28 more)

### Community 7 - "useFfSession"
Cohesion: 0.15
Nodes (39): logsAskLlm(), ffFmtRelative(), fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), ffFmtTs(), ApexJobsCard() (+31 more)

### Community 8 - "import.js"
Cohesion: 0.10
Nodes (43): csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv(), toCsv(), sf, ffBulkFetch(), ffBulkIngestClose() (+35 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "records.js"
Cohesion: 0.12
Nodes (31): _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi(), _ffDescribeCache, ffIsApiMissError(), recordsListObjects(), EMPTY_ARTS (+23 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.09
Nodes (44): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+36 more)

### Community 12 - "apex.js"
Cohesion: 0.10
Nodes (35): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+27 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.15
Nodes (29): buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn(), removeEmptyLayoutColumns() (+21 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (56): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+48 more)

### Community 15 - "confirmDialog"
Cohesion: 0.16
Nodes (26): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+18 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.08
Nodes (29): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Free (test) AI provider (+21 more)

### Community 17 - "report-spec.js"
Cohesion: 0.16
Nodes (25): reportKind, arr(), CHART_FROM_SF, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS (+17 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (33): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+25 more)

### Community 19 - "ref_node_assert"
Cohesion: 0.05
Nodes (50): cleanDetail(), friendlyError(), RULES, describe(), ENDS, finish(), groupBy(), insights() (+42 more)

### Community 20 - "flow-story.js"
Cohesion: 0.16
Nodes (26): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+18 more)

### Community 21 - "llm-service.js"
Cohesion: 0.08
Nodes (37): setShowUsageToast(), CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl(), ensureProviderAccess(), FIXED_PROVIDER_ORIGINS (+29 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.10
Nodes (43): handbookPrompt(), checklistProgress(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness(), orgGuideEli5(), forgetBook() (+35 more)

### Community 23 - "ai-builder.test.js"
Cohesion: 0.11
Nodes (30): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+22 more)

### Community 24 - "ai-flows-ui.js"
Cohesion: 0.21
Nodes (20): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+12 more)

### Community 25 - "llm.js"
Cohesion: 0.09
Nodes (42): buildEntry(), estimateTokens(), recordAiCall(), abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit() (+34 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (43): applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys, DESCRIBE, describeXml() (+35 more)

### Community 27 - "release-impact.js"
Cohesion: 0.16
Nodes (26): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), explainImpact() (+18 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (103): addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers(), diffSummary() (+95 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (29): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+21 more)

### Community 30 - "ai-usage.js"
Cohesion: 0.10
Nodes (48): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+40 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (33): action, default_icon, default_title, background, service_worker, type, commands, open-object-creator (+25 more)

### Community 32 - "release-manual.js"
Cohesion: 0.15
Nodes (22): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+14 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.08
Nodes (50): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), APEX_TEMPLATES, apexClassSource(), apexController() (+42 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.11
Nodes (32): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, escapeSoqlString(), FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, FIELD_TYPES, findBalancedEnd(), firstObjectIn() (+24 more)

### Community 35 - "tabs/access.js"
Cohesion: 0.12
Nodes (32): buildCompareMatrix(), buildRoleGroupMatrix(), differs(), diffSummary(), filterMatrix(), humanizePermission(), markUnreadSections(), matchPermSet() (+24 more)

### Community 36 - "builder-fixes.test.js"
Cohesion: 0.07
Nodes (24): buildChatEntry(), CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState() (+16 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.13
Nodes (46): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+38 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.08
Nodes (44): EDITABLE_KINDS, asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES (+36 more)

### Community 39 - "access-data.js"
Cohesion: 0.16
Nodes (27): combineAccess(), effectiveAccess(), permSetDisplayName(), soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames() (+19 more)

### Community 40 - "compKey"
Cohesion: 0.13
Nodes (21): compKey(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY() (+13 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (35): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+27 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "handbook-plus.js"
Cohesion: 0.15
Nodes (27): An, accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), explainFlexiPage(), lc() (+19 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.10
Nodes (45): CMDT_FIELD_TYPES, cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+37 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.19
Nodes (23): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), editDraftFromSource(), langForPath(), newApexClasses() (+15 more)

### Community 46 - "confirmDialog"
Cohesion: 0.16
Nodes (23): escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), ffIsSfId(), ffRecordUrl(), openRecordInSf(), approvalAction() (+15 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.12
Nodes (39): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+31 more)

### Community 49 - "tabs/access.js"
Cohesion: 0.09
Nodes (71): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), sourceMemberDeletes(), allTypes(), compareCounts() (+63 more)

### Community 50 - "export.js"
Cohesion: 0.10
Nodes (41): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, formatSoql() (+33 more)

### Community 51 - "release-store.js"
Cohesion: 0.11
Nodes (40): crc32(), CRC_TABLE, dec, deflateRaw(), enc, inflateRaw(), readZip(), textToBytes() (+32 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 54 - "handbook.js"
Cohesion: 0.39
Nodes (11): asList(), buildHandbook(), FLOW_KIND_LABEL, flowLibrary(), flowSetsStage(), flowStageValues(), formulaStageValues(), LANES (+3 more)

### Community 55 - "openSidebar"
Cohesion: 0.27
Nodes (11): closeOrgLogins(), closeSidebar(), closeUserPopup(), fetchUserCard(), openSidebar(), openUserPopup(), outsideUserPopup(), paintUserChip() (+3 more)

### Community 56 - "plan-fields.js"
Cohesion: 0.30
Nodes (10): describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults(), fieldDetailSummary(), NEEDS_DETAILS, permissionSetNameFor() (+2 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.16
Nodes (23): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+15 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.10
Nodes (44): listViewXml(), coerceValue(), isSfId(), MAX_RECORDS, normalizeRecordSpec(), recordKind, activeUsers(), AI_BUILDER_API (+36 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "createButton"
Cohesion: 0.29
Nodes (11): applyLauncherPos(), clampPx(), createButton(), defaultPx(), dismissLauncherTip(), freeSpace(), launcherTipSeen(), loadLauncherPos() (+3 more)

### Community 63 - "inspector-panel.js"
Cohesion: 0.20
Nodes (15): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, useSfTimeZoneTick(), FF_TRIM_KEYS, ffApplyRestore(), ffAtLeast() (+7 more)

### Community 64 - "spec.js"
Cohesion: 0.17
Nodes (20): addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), ELEMENT_LABEL, FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "core/access.js"
Cohesion: 0.15
Nodes (19): ACCESS, baseColumnLabels(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml(), describeRowDiff(), LETTER_LABEL (+11 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.19
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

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
Cohesion: 0.06
Nodes (64): getAllCookies(), getCookie(), handleVault(), listLoggedInOrgs(), loadVault(), requireUnlocked(), resolveSfHost(), SESSION_COOKIE_DOMAINS (+56 more)

### Community 74 - "plan-editor-ui.js"
Cohesion: 0.20
Nodes (18): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+10 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "runApiNamesToggle"
Cohesion: 0.17
Nodes (24): apiFieldKind(), apiNamesToast(), buildApiChip(), buildApiKindChip(), copyApiText(), copyTextPlain(), deepElements(), ensureApiNamesStyle() (+16 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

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

### Community 95 - "inspector.js"
Cohesion: 0.11
Nodes (36): excerptLog(), apiVersion, defaultApiVersion, getMyDomain(), sfConn, parseApexLog(), usersEnsureDebugLevel(), fetchPages() (+28 more)

### Community 96 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply() (+3 more)

### Community 98 - "org-guide-data.js"
Cohesion: 0.35
Nodes (13): escapeSoqlString(), COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages() (+5 more)

### Community 100 - "decompile.js"
Cohesion: 0.20
Nodes (12): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+4 more)

### Community 101 - "compile.js"
Cohesion: 0.28
Nodes (7): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, WEEKDAYS

### Community 102 - "ai-flows-api.js"
Cohesion: 0.33
Nodes (12): flowBuilderPath(), activateFlow(), flowExists(), isSandbox(), loadFlowVersion(), quote(), saveFlow(), tooling() (+4 more)

### Community 103 - "flow-xml.js"
Cohesion: 0.43
Nodes (7): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue()

### Community 104 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 631 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `inspector-panel.js` to `ai-fallback.test.js`, `object-creator.js`, `background.js`, `runApiNamesToggle`, `SaralForce browser extension`, `llm-service.js`, `manifest.json`, `inspector.js`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05907247399047787 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `inspector.js` to `release-sandboxes.js`, `app-tabs.js`, `object-creator.js`, `release-deploy.js`, `useFfSession`, `import.js`, `records.js`, `apex.js`, `confirmDialog`, `ai-flows-ui.js`, `release-impact.js`, `omnistudio.js`, `metadata-views.js`, `tabs/metadata.js`, `access-data.js`, `metadata-deploy.js`, `metadata-save.js`, `confirmDialog`, `tabs/access.js`, `export.js`, `ai-builder-api.js`, `api.js`, `queryAll`, `analytics-api.js`, `ai-flows-api.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04802631578947368 - nodes in this community are weakly interconnected._
- **Why does `hasValidConfig()` connect `metadata-templates.js` to `tabs/access.js`, `object-creator.js`, `metadata-views.js`, `tabs/metadata.js`, `useFfSession`, `release-ui.js`, `ai-builder-ui.js`, `App`, `confirmDialog`, `export.js`, `ref_node_assert`, `flow-story.js`, `llm-service.js`, `tabs/org-guide.js`, `llm.js`, `metadata-quality.js`, `inspector.js`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._