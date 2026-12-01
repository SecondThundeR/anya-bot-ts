// Generated from locales/ru.ftl by scripts/build-serverless-locale.mjs
export const messages = {
    "aidenPower.enabled":
        "Сила админов в деле! Теперь я не буду удалять запрещенный контент, отправленный ими",
    "aidenPower.disabled":
        "Чувствуете? Сила админов кажется исчезла :( Теперь я буду удалять запрещенный контент, отправленный ими",
    "aidenPierce.disabled": 'Отключен режим "Эйдена Пирса"',
    "aidenPierce.enabled": 'Активирован режим "Эйдена Пирса"',
    "aidenPierce.silentDisabled": 'Отключен тихий режим "Эйдена Пирса"',
    "aidenPierce.silentEnabled": 'Активирован тихий режим "Эйдена Пирса"',
    "aidenPierce.quote-1":
        "Haven't you heard? I'm the vigilante. I clean up mess like you.",
    "aidenPierce.quote-2":
        "You're the only problem I see now. And I'm coming for you.",
    "aidenPierce.quote-3": "Hey Bagley? Shut up.",
    "aidenPierce.quote-4": "Some fights are worth losing for.",
    "aidenPierce.quote-5":
        "You're a smart man, you should know when you're beaten.",
    "aidenPierce.quote-6": "How's your memory now? Better?",
    "aidenPierce.quote-7":
        "In my neighborhood, you stood up or you got beat down...\nSo I stood up. I ran with an ugly crowd. Learned how to fight. How to shoot.\nI paid for it too. I took the hits so my family wouldn't have to.\nMom always said we escaped Dad when we left him back in Belfast.\nShe only wanted peace for us and he was always fighting for something.\nShe saw that fire in me, too. She said her sweet little boy was gone -\nI'd turned into Dad. That should have stung, but it didn't. I was proud to hear it.",
    "cmdUsage.noUsageData": "Нет данных по использованию команд",
    "cmdUsage.messageHeader": "Данные по использованию команд:",
    "cmdUsage.usageMessage": "<code>{ $name }</code>: <b>{ $count } раз(а)</b>",
    "diceGameMessages.empty":
        "Укажите число от 1 до 6 и фразу, которую я отправлю, если оно выпадет. Например: <code>/dice 4 победа!</code>",
    "diceGameMessages.noTextProvided": "Вы не передали текст после числа",
    "diceGameMessages.missingText":
        "Какую фразу отправить, если выпадет { $number }? Например: { $example }",
    "diceGameMessages.notANumber":
        "Сначала укажите целое число от 1 до 6, затем фразу. Например: <code>/dice 4 победа!</code>",
    "diceGameMessages.wrongNumber":
        "У кубика шесть граней. Выберите число от 1 до 6. Например: <code>/dice 4 победа!</code>",
    "diceGameMessages.message": "Если падает { $number }, то { $text }",
    "help.description": "Расскажу, что я умею",
    "help.groupMessage":
        "Я могу делать такие вещи:\n/help - расскажу, что я умею\n/silent - не буду говорить после каждого удаленного стикера\n/aidenmode - контролирует удаление голосовых/видео сообщений\n/aidensilent - не буду говорить после каждого удаленного голосовых/видеосообщения\n/dice - отправлю сообщение с кубиком\n/noemoji - контролирует строгость удаления кастомных эмодзи (beta)\n/adminpower - позволяет отправлять администраторам запрещенный контент\n/silentonlocale <code>текст</code> - буду говорить это, когда вы разрешите мне говорить о стикерах\n/silentonlocalereset - буду говорить как прежде, когда вы разрешите мне говорить о стикерах\n/silentofflocale <code>текст</code> - буду говорить это, когда мне не стоит говорить о стикерах\n/silentofflocalereset - буду говорить как прежде, когда мне не стоит говорить о стикерах\n/messagelocale <code>текст</code> - буду говорить это, когда увижу любой плохой стикер\n/messagelocalereset - буду говорить как прежде, когда увижу любой плохой стикер",
    "help.pmMessage":
        "Я могу делать такие вещи:\n/help - расскажу, что я умею\n/addwl <code>айди</code> - добавлю этот айди в список хороших чатов\n/remwl <code>айди</code> - удалю айди чата из списка хороших чатов\n/silentremwl <code>айди</code> - тихо удалю айди чата из списка хороших чатов\n/getwl - покажу все хорошие чаты и айди\n/addil <code>айди</code> - добавлю этот айди в список плохих чатов\n/remil <code>айди</code> - удалю этот айди их списка плохих чатов\n/getil - покажу все айди плохих чатов\n/getcmdusage - покажу количество использований команд за всё время работы бота\n/export - экспортирую данные из базы данных в .dump файл\n/uptime - покажу сколько времени я уже работаю",
    "ignoreListMessages.added": "Хорошо, теперь я буду игнорировать этот чат!",
    "ignoreListMessages.removed":
        "Отлично, теперь я не буду игнорировать этот чат!",
    "ignoreListMessages.alreadyAdded": "Я давно уже игнорирую этот чат!",
    "ignoreListMessages.alreadyRemoved": "Я и так не игнорирую этот чат!",
    "ignoreListMessages.addedAndUnwhitelisted":
        "Я убрала этот чат из списка хороших чатов и теперь игнорирую его!",
    "ignoreListMessages.keyboardAdded": "Хорошо, я теперь игнорирую этот чат!",
    "ignoreListMessages.chatMessage":
        "Простите, но этот чат был добавлен в список игнорируемых чатов! Я не могу тут находиться, поэтому мне придется уйти",
    "ignoreListMessages.idsListHeader": "Айди чатов, которые я игнорирую:",
    "ignoreListMessages.idsListEmpty":
        "Пока я не записала ни одного айди чата, которые я буду игнорировать",
    "importMessages.wrongFormat":
        "Неверный формат файла. Необходимо отправить .dump файл",
    "importMessages.confirmation":
        "Восстановить базу данных из этого файла? Текущие данные будут полностью заменены",
    "importMessages.buttonConfirm": "Восстановить",
    "importMessages.buttonCancel": "Отмена",
    "importMessages.cancelled":
        "Восстановление отменено, база данных не изменена",
    "importMessages.expired":
        "Время на подтверждение истекло. Отправьте файл заново",
    "importMessages.inProgress": "Идет импортирование данных...",
    "importMessages.success": "Успешно импортировано!",
    "importMessages.error":
        "Произошла ошибка при импортировании данных! Выполняется откат импорта. Детали:\n<code>{ $errorMessage }</code>",
    "importMessages.unknownError":
        "Произошла неизвестная ошибка при импортировании данных! Выполняется откат импорта",
    "exportMessages.dumpError":
        "Ошибка при экспортировании данных! (Exitcode: { $exitCode }, Stderr: { $stderr })",
    "exportMessages.unknownError":
        "Произошла неизвестная ошибка при экспортировании данных!",
    "keyboardMessages.buttonYes": "Да",
    "keyboardMessages.buttonNo": "Нет",
    "keyboardMessages.buttonIgnore": "Игнорировать",
    "keyboardMessages.keyboardError":
        "Не удалось обработать операцию. Скорее всего бот был забанен или кикнут из чата",
    "nicknameGenerator.tooLong": "Длина никнейма слишком большая",
    "nicknameGenerator.title": "Сгенерировать никнейм",
    "nicknameGenerator.titleWithLength":
        "Сгенерировать никнейм с длинной { $length }",
    "nicknameGenerator.messageText":
        "Сгенерированный никнейм: <code>{ $nickname }</code>",
    "nicknameGenerator.description": "Стиль ubdjshdb",
    "noEmoji.enabled": "Теперь я буду удалять все кастомные эмодзи",
    "noEmoji.disabled": "Теперь я не буду удалять все кастомные эмодзи",
    "otherMessages.callbackSuccess": "Операция выполнена успешно!",
    "otherMessages.callbackFailure": "Операция выполнена с ошибками!",
    "otherMessages.callbackWrongUser": "Вы не запрашивали изменение текста!",
    "otherMessages.unknownUser": "неизвестный пользователь",
    "otherMessages.stringIsEmpty":
        "Вы не передали мне, что же говорить вместо тех слов!",
    "otherMessages.noChatIDProvided": "Вы не передали мне айди чата!",
    "otherMessages.noPMHint":
        "Простите, но я не работаю в личных чатах. Чтобы начать со мной работу, добавьте меня в общий чат",
    "otherMessages.creatorPMHint":
        "Добро пожаловать! Используйте команду /help, чтобы узнать больше о командах для управления ботом",
    "otherMessages.botGreeting": "Привет! Спасибо, что добавили меня.",
    "otherMessages.botAdminHint":
        "Чтобы я могла бороться в полную силу, мне нужны права на удаление сообщений! Будет здорово, если вы мне выдадите их",
    "otherMessages.botAdminNote":
        "Теперь я могу бороться со стикерами в полную силу!",
    "otherMessages.uptimeMessage": "Текущее время работы:",
    "silentMessages.enabledDefault":
        "Поняла! Теперь я буду бороться со стикерами в тишине",
    "silentMessages.disabledDefault":
        "Ура! Буду говорить обо всех стикерах сразу же",
    "silentMessages.enabledMessageChange":
        "Теперь я буду говорить это, когда мне не стоит говорить о стикерах!",
    "silentMessages.disabledMessageChange":
        "Теперь я буду говорить это, когда вы разрешите мне говорить о стикерах!",
    "silentMessages.enabledMessageReset":
        "Теперь я буду говорить как раньше, когда мне не стоит говорить о стикерах!",
    "silentMessages.disabledMessageReset":
        "Теперь я буду говорить как раньше, когда вы разрешите мне говорить о стикерах!",
    "stickerMessages.messageDefault":
        "мой папа говорит, что такие стикеры используют плохие дяди!",
    "stickerMessages.messageReset":
        "Хорошо, теперь я буду говорить как прежде, когда увижу любой плохой стикер",
    "stickerMessages.messageWithMentionChanged":
        "Хорошо, теперь я буду говорить это,",
    "stickerMessages.mentionModeYes":
        "а также упоминать того, кто отправил стикер",
    "stickerMessages.mentionModeNo":
        "а также не упоминать того, кто отправил стикер",
    "stickerMessages.mentionQuestion":
        "Хорошо, теперь я буду говорить так. Однако, стоит ли мне упоминать того, кто отправил стикер?",
    "stickerMessages.noTextProvided": "Вы не сказали, что мне говорить!",
    "stickerMessages.timeoutError":
        "Новый текст я запомнила, но ответа насчет упоминания я не услышала, поэтому оставила упоминание как было. Если хотите его поменять, отправьте запрос через команду еще раз",
    "stickerMessages.inProgress":
        "Я уже учу новый текст, попробуйте позже или подождите, пока прошлый запрос завершится",
    "whiteListMessages.added": "Ура, теперь я могу работать в этом чате!",
    "whiteListMessages.removed":
        "Хорошо, теперь я не буду работать в этом чате!",
    "whiteListMessages.alreadyAdded": "Я давно могу работать в этом чате!",
    "whiteListMessages.alreadyRemoved": "Я и так не могу работать в этом чате!",
    "whiteListMessages.addedAndUnignored":
        "Я убрала этот чат из списка плохих чатов и теперь могу работать в нём!",
    "whiteListMessages.keyboardAdded":
        "Поняла, теперь я могу работать в этом чате!",
    "whiteListMessages.keyboardRemoved":
        "Хорошо, я теперь не буду работать в этом чате!",
    "whiteListMessages.newChatInfo":
        "Меня хочет добавить { $user } в чат { $chat }! Можно ли мне там работать?",
    "whiteListMessages.chatMessage":
        "Привет. К сожалению, пока что я не могу у вас работать, так как я не знаю этот чат, поэтому я буду просто игнорировать все сообщения",
    "whiteListMessages.accessRevoked":
        "Привет. К сожалению, мне отозвали разрешение на работу в этом чате и сейчас я буду просто игнорировать все сообщения",
    "whiteListMessages.accessGranted":
        "Ура! Мне дали разрешение на работу в этом чате! Теперь я смогу помогать вам удалять премиум стикеры.",
    "whiteListMessages.chatsListHeader": "Я сейчас работаю в:",
    "whiteListMessages.idsListHeader": "Я запомнила такие айди чатов:",
    "whiteListMessages.empty":
        "Пока я не записала ни одного айди чата, в которых я могу работать.",
    "general.commandsUpdated": "Команды были обновлены",
    "start.description": "Начать работу с ботом",
    "setcommands.description": "Обновить список команд бота",
    "addwl.description": "Добавить чат в список хороших чатов",
    "remwl.description": "Удалить чат из списка хороших чатов",
    "silentremwl.description": "Тихо удалить чат из списка хороших чатов",
    "getwl.description": "Показать все хорошие чаты и айди",
    "addil.description": "Добавить чат в список плохих чатов",
    "remil.description": "Удалить чат из списка плохих чатов",
    "getil.description": "Показать все айди плохих чатов",
    "getcmdusage.description": "Показать количество использований команд",
    "export.description": "Экспортировать данные из базы данных в .dump файл",
    "uptime.description": "Показать время работы бота",
    "adminpower.description":
        "Разрешить администраторам отправлять запрещенный контент",
    "aidenmode.description": "Управлять удалением голосовых/видеосообщений",
    "aidensilent.description":
        "Не говорить после каждого удаленного голосового/видеосообщения",
    "dice.description": "Отправить сообщение с кубиком",
    "messagelocale.description": "Изменить текст при удалении плохого стикера",
    "messagelocalereset.description":
        "Вернуть стандартный текст при удалении плохого стикера",
    "noemoji.description": "Управлять строгостью удаления кастомных эмодзи",
    "silent.description": "Не говорить после каждого удаленного стикера",
    "silentonlocale.description":
        "Изменить текст для разрешения говорить о стикерах",
    "silentonlocalereset.description":
        "Вернуть стандартный текст для разрешения говорить о стикерах",
    "silentofflocale.description": "Изменить текст для тихого режима",
    "silentofflocalereset.description":
        "Вернуть стандартный текст для тихого режима",
};
