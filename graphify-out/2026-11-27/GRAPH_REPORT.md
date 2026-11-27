# Graph Report - sf-object-creator  (2026-11-27)

## Corpus Check
- 273 files · ~413,720 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 4, (none) 3, .csv 1)

## Summary
- 3077 nodes · 10073 edges · 95 communities (94 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 442 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ea902fb5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- object-creator.js
- App
- release.js
- release-core.test.js
- records.js
- import.js
- llm-stream.test.js
- tabs/soql.js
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
- ai-builder.test.js
- queryAll
- llm.js
- mock-release.js
- release-impact.js
- omnistudio.js
- metadata-xml.js
- ai.js
- manifest.json
- release-manual.js
- metadata-templates.js
- object-builder-rules.js
- tabs/access.js
- builder-fixes.test.js
- handbook-plus.js
- tabs/metadata.js
- sharing-compare.js
- access-data.js
- ai-builder-ui.js
- soql-complete.js
- ai-usage.js
- metadata-deploy.js
- metadata-save.js
- metadata-new.js
- package.json
- deploy-api.js
- core/access.js
- ref_node_assert
- tabs/release-history.js
- docs/FEATURES.md
- inspector-panel.js
- record-nav-ui.js
- button.js
- apex.js
- metadata-quality.js
- deploy-errors.js
- handbook-export.js
- mock-analytics.js
- api.js
- OptionsApp
- cmdt-data.js
- safeCopyText
- messaging.js
- ai-fallback.test.js
- release-state.js
- visual-snapshots.js
- apex-lint.js
- mock-omni.js
- readme-screenshots.js
- with
- background.js
- package.js
- Verified bugs in v1.6.0
- report-spec.js
- showcase.js
- SaralForce Privacy Policy
- ai-builder-api.js
- El
- analytics-api.js
- github-settings.js
- mock-sandboxes.js
- index.js
- Metadata browser
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- org-guide-data.js
- XML
- sessionError
- inspector.js
- dashboard.js

## God Nodes (most connected - your core abstractions)
1. `App` - 98 edges
2. `DeployView()` - 69 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 55 edges
5. `escapeSoqlString()` - 50 edges
6. `safeCopyText()` - 49 edges
7. `queryAll()` - 45 edges
8. `confirmDialog()` - 45 edges
9. `downloadText()` - 44 edges
10. `hasValidConfig()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `applyZip()` --calls--> `parsePackageXml()`  [EXTRACTED]
  scripts/mock-release.js → addon/core/deploy.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (95 total, 1 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (97): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+89 more)

### Community 1 - "deploy.js"
Cohesion: 0.07
Nodes (40): arr(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES, classifyComponents(), componentLabel() (+32 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), appTabsResolveCurrentUserId(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject() (+52 more)

### Community 3 - "object-creator.js"
Cohesion: 0.06
Nodes (40): isDuplicateError(), isRelationshipCollisionError(), PROFILE_ALIASES, relationshipCollisionName(), describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges() (+32 more)

### Community 4 - "App"
Cohesion: 0.06
Nodes (9): buildChatEntry(), chatToState(), upsertChat(), matchProfileFullName(), isAiConfigured(), postToParent(), escapeSoqlString(), App (+1 more)

### Community 5 - "release.js"
Cohesion: 0.08
Nodes (75): permissionHolders(), AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes() (+67 more)

### Community 6 - "release-core.test.js"
Cohesion: 0.13
Nodes (23): backtrack(), diffLines(), diffStats(), myers(), sideBySide(), splitLines(), bytesToBase64(), crc32() (+15 more)

### Community 7 - "records.js"
Cohesion: 0.12
Nodes (40): EMPTY_ARTS, emptyArtSvg(), MOTIFS, ffFmtRelative(), fmtSfCell(), kickSfTzFetch(), useSfTimeZoneTick(), FriendlyError() (+32 more)

### Community 8 - "import.js"
Cohesion: 0.09
Nodes (52): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), parseCsv(), sf, ffBulkFetch(), ffBulkIngestClose() (+44 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.10
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "tabs/soql.js"
Cohesion: 0.16
Nodes (28): formatSoql(), explainSoql(), suggestSoqlFix(), columnsOf(), downloadText(), flattenRecord(), stripAttributes(), toCsv() (+20 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.09
Nodes (44): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+36 more)

### Community 12 - "metadata-views.js"
Cohesion: 0.13
Nodes (46): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+38 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.16
Nodes (32): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+24 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (54): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, contacts, coverage (+46 more)

### Community 15 - "release-deploy.js"
Cohesion: 0.09
Nodes (47): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+39 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.06
Nodes (43): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+35 more)

### Community 17 - "llm-service.js"
Cohesion: 0.09
Nodes (39): showUsageToast(), openInspectorInNewTab(), Celebrate(), CONFETTI_COLORS, CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess() (+31 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (33): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+25 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "flow-story.js"
Cohesion: 0.13
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 21 - "logs.js"
Cohesion: 0.14
Nodes (28): excerptLog(), applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit() (+20 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.09
Nodes (45): handbookPrompt(), buildChecklist(), checklistProgress(), suggestedQuestions(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness() (+37 more)

### Community 23 - "ai-builder.test.js"
Cohesion: 0.13
Nodes (27): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+19 more)

### Community 24 - "queryAll"
Cohesion: 0.13
Nodes (30): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+22 more)

### Community 25 - "llm.js"
Cohesion: 0.10
Nodes (36): buildEntry(), estimateTokens(), recordAiCall(), abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit() (+28 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (44): splitParentFile(), applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys, DESCRIBE (+36 more)

### Community 27 - "release-impact.js"
Cohesion: 0.12
Nodes (31): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+23 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (95): addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers(), diffSummary() (+87 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.16
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+20 more)

### Community 30 - "ai.js"
Cohesion: 0.11
Nodes (40): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+32 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (33): action, default_icon, default_title, background, service_worker, type, commands, open-object-creator (+25 more)

### Community 32 - "release-manual.js"
Cohesion: 0.18
Nodes (19): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+11 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.17
Nodes (26): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), AURA_INTERFACES, AURA_TEMPLATES, auraFiles() (+18 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.08
Nodes (50): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+42 more)

### Community 35 - "tabs/access.js"
Cohesion: 0.13
Nodes (25): diffSummary(), filterMatrix(), markUnreadSections(), matchPermSet(), matchUser(), mergeCompareData(), pickKey(), splitPick() (+17 more)

### Community 36 - "builder-fixes.test.js"
Cohesion: 0.09
Nodes (23): CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState(), oldestOtherHostChat() (+15 more)

### Community 37 - "handbook-plus.js"
Cohesion: 0.19
Nodes (21): storyText(), accessSummary(), askContext(), asList(), changesSince(), explainFlexiPage(), lc(), parseCitations() (+13 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.09
Nodes (42): EDITABLE_KINDS, asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES (+34 more)

### Community 39 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 40 - "access-data.js"
Cohesion: 0.17
Nodes (25): combineAccess(), soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames(), loadPermSetList(), loadPermSetsWithPerms() (+17 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.15
Nodes (25): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), AiBuilder(), ask() (+17 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "ai-usage.js"
Cohesion: 0.10
Nodes (48): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+40 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.17
Nodes (23): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+15 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.19
Nodes (23): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), editDraftFromSource(), langForPath(), newApexClasses() (+15 more)

### Community 46 - "metadata-new.js"
Cohesion: 0.12
Nodes (25): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), validateForm(), currentHost(), isInspectorTab() (+17 more)

### Community 47 - "package.json"
Cohesion: 0.10
Nodes (25): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+17 more)

### Community 48 - "deploy-api.js"
Cohesion: 0.17
Nodes (25): chunk(), keepListRow(), reportSessionExpired(), cancelDeploy(), connFor(), ctxFor(), currentOrgConn(), deployStatus() (+17 more)

### Community 49 - "core/access.js"
Cohesion: 0.12
Nodes (30): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+22 more)

### Community 50 - "ref_node_assert"
Cohesion: 0.11
Nodes (20): csvEscape(), decodeCsvBytes(), guardFormula(), toCsv(), cleanDetail(), friendlyError(), RULES, dateInZone() (+12 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.11
Nodes (58): chunkMembers(), componentsFromZip(), fileWeight(), membersFromKeys(), presetTypes(), splitKey(), DRIFT_LABELS, formatBytes() (+50 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.17
Nodes (16): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Export (Data API / Bulk API 2.0), Import, Debug Logs and Profile (+8 more)

### Community 53 - "inspector-panel.js"
Cohesion: 0.18
Nodes (16): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, metadataTargetFromUrl(), FF_TRIM_KEYS, ffAtLeast(), ffClone() (+8 more)

### Community 54 - "record-nav-ui.js"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 55 - "button.js"
Cohesion: 0.11
Nodes (42): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), clampPx(), closeSidebar(), closeUserPopup() (+34 more)

### Community 56 - "apex.js"
Cohesion: 0.13
Nodes (31): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+23 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.16
Nodes (23): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+15 more)

### Community 58 - "deploy-errors.js"
Cohesion: 0.13
Nodes (22): compKey(), dependencyGaps(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX() (+14 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.19
Nodes (20): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), An (+12 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "OptionsApp"
Cohesion: 0.19
Nodes (3): hostsOf(), OptionsApp, requestOrigins()

### Community 63 - "cmdt-data.js"
Cohesion: 0.23
Nodes (21): CMDT_FIELD_TYPES, cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+13 more)

### Community 64 - "safeCopyText"
Cohesion: 0.37
Nodes (16): fmtDateTime(), fmtNum(), ApexJobsCard(), AuditCard(), ffAgo(), fmtStorage(), isSfIdLike(), LoginHistoryCard() (+8 more)

### Community 65 - "messaging.js"
Cohesion: 0.29
Nodes (11): getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), queryHostRecord(), runningAsExtensionPage(), SALESFORCE_HOST_SUFFIXES (+3 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.21
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

### Community 67 - "release-state.js"
Cohesion: 0.08
Nodes (41): assembleParentFile(), METADATA_TYPES, TYPE_BY_NAME, CHILD_BY_DIR, CHILD_SOURCE, childToDoc(), componentsFromSource(), docToChild() (+33 more)

### Community 68 - "visual-snapshots.js"
Cohesion: 0.17
Nodes (9): playwright-core@^1.64.1, playwright-core, capture(), [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS (+1 more)

### Community 69 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.21
Nodes (17): BOOL_TAGS, dataMapperFiles(), dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula() (+9 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.16
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 73 - "background.js"
Cohesion: 0.22
Nodes (7): getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), SESSION_COOKIE_DOMAINS, myDomainLabel(), sameOrgDomain()

### Community 74 - "package.js"
Cohesion: 0.09
Nodes (16): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+8 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "report-spec.js"
Cohesion: 0.19
Nodes (21): arr(), CHART_FROM_SF, CHART_TYPE_MAP, CHART_TYPES, chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS, DATE_GRANULARITIES (+13 more)

### Community 77 - "showcase.js"
Cohesion: 0.16
Nodes (21): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, SHOT_SPOTS (+13 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "ai-builder-api.js"
Cohesion: 0.11
Nodes (33): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewSoql(), listViewToken(), listViewXml(), normalizeListViewSpec(), quote() (+25 more)

### Community 80 - "El"
Cohesion: 0.22
Nodes (3): El, el(), item()

### Community 81 - "analytics-api.js"
Cohesion: 0.20
Nodes (19): dashboardContext(), folderApply(), addFolderShares(), base(), createFolder(), createReport(), deleteDashboard(), deleteFolder() (+11 more)

### Community 82 - "github-settings.js"
Cohesion: 0.53
Nodes (5): GITHUB_ORIGIN, saveGithubConfig(), testGithub(), GitHubCard(), requestAccess()

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.14
Nodes (11): HANDOFF_KINDS, AREAS, KINDS, listViewKind, ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec() (+3 more)

### Community 85 - "Metadata browser"
Cohesion: 0.29
Nodes (8): Metadata draft editor and Check compile, Metadata browser, OmniStudio Data Mappers, Org Handbook and Technical map, package.xml basket, Sandbox Studio, SandShift release center, Schema viewer and Data quality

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

### Community 91 - "org-guide-data.js"
Cohesion: 0.22
Nodes (17): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+9 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 95 - "inspector.js"
Cohesion: 0.12
Nodes (33): escapeSoqlLike(), apiVersion, defaultApiVersion, getMyDomain(), sfConn, usersEnsureDebugLevel(), ffIcon(), ffIsSfId() (+25 more)

### Community 96 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardKind, dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc() (+3 more)

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 582 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `inspector-panel.js` to `ai-fallback.test.js`, `object-creator.js`, `background.js`, `SaralForce browser extension`, `llm-service.js`, `button.js`, `manifest.json`, `inspector.js`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05897435897435897 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `inspector.js` to `release-sandboxes.js`, `app-tabs.js`, `object-creator.js`, `release.js`, `records.js`, `import.js`, `tabs/soql.js`, `metadata-views.js`, `release-deploy.js`, `logs.js`, `queryAll`, `release-impact.js`, `omnistudio.js`, `tabs/metadata.js`, `access-data.js`, `metadata-deploy.js`, `metadata-save.js`, `deploy-api.js`, `record-nav-ui.js`, `apex.js`, `api.js`, `cmdt-data.js`, `safeCopyText`, `ai-builder-api.js`, `analytics-api.js`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07400555041628122 - nodes in this community are weakly interconnected._
- **Why does `Settings and AI providers (Free test provider)` connect `SaralForce Privacy Policy` to `llm-service.js`, `docs/FEATURES.md`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._