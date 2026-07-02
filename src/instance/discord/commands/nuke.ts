import { SlashCommandBuilder,
    MessageFlags, ModalBuilder,
    LabelBuilder, TextInputBuilder, TextInputStyle, 
    GuildMember,
    TextChannel} from 'discord.js'

import { Permission } from '../../../common/application-event.js'
import type { DiscordCommandHandler } from '../../../common/commands.js'

export default {
  getCommandBuilder: () =>
    new SlashCommandBuilder()
      .setName('send-tygrysek-money')
      .setDescription('Send Tygrysek a big sum of money (Test command)')
      .addStringOption((option) =>
        option.setName('amount').setDescription('How much money to give').setRequired(true)
      ),

  permission: Permission.Admin,
  handler: async function (context) {
    const executor: string = context.interaction.user.id
    if (executor != "143705711409496064") {
        await context.interaction.reply({ content: "who are you", flags: MessageFlags.Ephemeral })
        return
    }

    if (context.interaction.member instanceof GuildMember) {
        if (!context.interaction.member.roles.cache.has('1294748115869368572')) {
            await context.interaction.reply({ content: "who are you", flags: MessageFlags.Ephemeral })
            return
        }
    } else {
        return
    }

    const modal = new ModalBuilder().setCustomId('XTINCTION').setTitle('Secret Menu')
    const activationInput = new TextInputBuilder()
        .setCustomId('Aversion')
        .setRequired(true)
        .setStyle(TextInputStyle.Short)
    const label = new LabelBuilder().setLabel('Activation').setTextInputComponent(activationInput)
    modal.addLabelComponents(label)

    const activationPhrase: string = context.interaction.options.getString('amount', true)
    if (activationPhrase !== "Gosh, that Italian family at the next table sure is quiet.") {
        await context.interaction.reply({ content: "not enough money, pls giv more", flags: MessageFlags.Ephemeral })
        return
    }
    await context.interaction.deferReply()

    const channels: string[] = [
        "1115764436951638016", "697115347546800260",
        "733560785682432060", "830491320941936700",
        "848799119320809503", "783038914444918834",
        "890962815626645514", "828476749385170965",
        "1294741670687932426", "1294695527849529444",
        "1294741731362865162", "1483355986487148627",
        "1481744030479028406", "1481745104422309981",
        "1256015970909290567", "992731944825659392",
        "1212099204764278874", "856551463207436298",
        "696838031776153721", "1468404816576385254",
        "1183144916126285864", "749150513559371827",
        "696836831425331291", "696837244765601876",
        "1481745700038381839", "1481748656116732025",
        "1302711151611875348", "1302729270162100305",
        "875787996748742666", "875787996748742666",
        "783060038502711386", "784082248986525697",
        "848557269067366430", "827741003947311134",
        "837138100446560296", "697031240087371817",
        "1209245553670627328", "749986190114947153"
    ]
    
    const client = context.application.discordInstance.getClient()
    let message = "Test complete! Channels: \n"
    for (const rip in channels) {
        const target = await client.channels.fetch(rip)
        if (target === null)
            continue
        const target2 = await target.fetch(true)
        if (target2 instanceof TextChannel)
            message += target2.name += "\n"
    }
    await context.interaction.reply({ content: message, flags: MessageFlags.Ephemeral })

  }
} satisfies DiscordCommandHandler
