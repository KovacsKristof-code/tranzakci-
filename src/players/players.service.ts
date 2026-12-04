import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PresentDto } from './dto/present.dto.js';

@Injectable()
export class PlayersService {
  constructor(private readonly prisma: PrismaService) {}

  roll(id: number) {
    return this.prisma.$transaction(async (tx) => {
      const player = await tx.player.findUnique({ where: { id } });
      if (!player || player.coins < 3000) {
        throw new ConflictException('Nincs elég coin');
      }

      await tx.player.update({
        where: { id },
        data: { coins: { decrement: 3000 } },
      });

      const types = ['sword', 'bow', 'gun'];
      const type = types[Math.floor(Math.random() * types.length)];
      const atk = Math.floor(Math.random() * 91) + 10; // 10-100

      return tx.weapons.create({ data: { type, atk, playerID: id } });
    });
  }

  transfer(id: number, dto: PresentDto) {
    return this.prisma.$transaction(async (tx) => {
      const player = await tx.player.findUnique({ where: { id } });
      const cost = dto.amount + 500;
      if (!player || player.coins < cost) {
        throw new ConflictException('Nincs elég coin');
      }

      const sender = await tx.player.update({
        where: { id },
        data: { coins: { decrement: cost } },
      });

      try {
        await tx.player.update({
          where: { id: dto.targetId },
          data: { coins: { increment: dto.amount } },
        });
      } catch {
        throw new ConflictException('A cél játékos nem létezik');
      }

      // ha saját magának küld, a friss egyenleget adjuk vissza
      return dto.targetId === id
        ? tx.player.findUniqueOrThrow({ where: { id } })
        : sender;
    });
  }
}